import { NextRequest, NextResponse } from "next/server"
import https from "node:https"
import http from "node:http"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"
// Tiempo máximo de la función en Vercel. Las respuestas de la IA llegan en tramos y pueden durar más de 10 s.
export const maxDuration = 60

// Tiempo máximo sin recibir datos del backend. La IA puede "pensar" antes del primer tramo.
const IDLE_TIMEOUT_MS = 15_000
const AI_IDLE_TIMEOUT_MS = 55_000

const IS_PRODUCTION = process.env.NODE_ENV === "production"

// En producción BACKEND_URL es obligatoria. El valor local solo existe para desarrollo.
const BACKEND_URL = (process.env.BACKEND_URL || (IS_PRODUCTION ? "" : "https://localhost:7140")).replace(/\/+$/, "")

function isLocalHost(url: string): boolean {
    try {
        const { hostname } = new URL(url)
        return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "[::1]"
    } catch {
        return false
    }
}

// El certificado de desarrollo de .NET es autofirmado: solo se acepta sin verificar si el
// backend es local y no estamos en producción. Con cualquier otro servidor el certificado se valida.
const agent = new https.Agent({
    rejectUnauthorized: IS_PRODUCTION || !isLocalHost(BACKEND_URL),
    keepAlive: true,
    maxSockets: 64,
})

const HOP_BY_HOP_REQ_HEADERS = new Set([
    "host",
    "content-length",
    "connection",
    "keep-alive",
    "transfer-encoding",
    "upgrade",
    "proxy-connection",
    "te",
])

const HOP_BY_HOP_RES_HEADERS = new Set([
    "connection",
    "keep-alive",
    "transfer-encoding",
    "upgrade",
    "proxy-connection",
    "te",
    "content-length",
])

const IDEMPOTENT_METHODS = new Set(["GET", "HEAD", "OPTIONS"])
const TRANSIENT_NETWORK_CODES = new Set(["ECONNREFUSED", "ECONNRESET", "EPIPE", "EAI_AGAIN"])

function delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms))
}

function forwardOnce(
    targetUrl: string,
    method: string,
    headers: Record<string, string>,
    bodyBuffer: Buffer | undefined,
    idleTimeoutMs: number
): Promise<NextResponse> {
    return new Promise<NextResponse>((resolve, reject) => {
        const isHttps = targetUrl.startsWith("https")
        const client = isHttps ? https : http

        const proxyReq = client.request(
            targetUrl,
            {
                method,
                headers,
                agent: isHttps ? agent : undefined,
            },
            (proxyRes) => {
                const resHeaders = new Headers()

                Object.entries(proxyRes.headers).forEach(([k, v]) => {
                    if (v === undefined) return
                    if (HOP_BY_HOP_RES_HEADERS.has(k.toLowerCase())) return
                    if (Array.isArray(v)) {
                        v.forEach((val) => resHeaders.append(k, val))
                    } else {
                        resHeaders.set(k, v)
                    }
                })

                const statusCode = proxyRes.statusCode || 200
                const isNullBodyStatus = statusCode === 204 || statusCode === 205 || statusCode === 304

                if (statusCode >= 500) {
                    console.error(`[Proxy ${statusCode}] ${method} ${targetUrl}`)
                }

                if (isNullBodyStatus) {
                    proxyRes.resume()
                    resolve(
                        new NextResponse(null, {
                            status: statusCode,
                            statusText: proxyRes.statusMessage,
                            headers: resHeaders,
                        })
                    )
                    return
                }

                const webStream = new ReadableStream<Uint8Array>({
                    start(controller) {
                        proxyRes.on("data", (chunk: Buffer | string) => {
                            try {
                                controller.enqueue(
                                    Buffer.isBuffer(chunk) ? new Uint8Array(chunk) : new Uint8Array(Buffer.from(chunk))
                                )
                            } catch {
                                proxyRes.destroy()
                            }
                        })
                        proxyRes.on("end", () => {
                            try {
                                controller.close()
                            } catch {
                                // Stream ya cerrado
                            }
                        })
                        proxyRes.on("error", (err) => {
                            try {
                                controller.error(err)
                            } catch {
                                // Stream ya cerrado
                            }
                        })
                    },
                    cancel() {
                        proxyRes.destroy()
                    },
                })
                resolve(
                    new NextResponse(webStream, {
                        status: statusCode,
                        statusText: proxyRes.statusMessage,
                        headers: resHeaders,
                    })
                )
            }
        )

        proxyReq.setTimeout(idleTimeoutMs, () => {
            proxyReq.destroy(new Error(`Backend request timed out after ${idleTimeoutMs}ms (${targetUrl})`))
        })

        proxyReq.on("error", (err) => {
            reject(err)
        })

        if (bodyBuffer) {
            proxyReq.write(bodyBuffer)
        }
        proxyReq.end()
    })
}

async function handleProxy(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
    if (!BACKEND_URL) {
        console.error("[Proxy Error] Falta la variable de entorno BACKEND_URL")
        return NextResponse.json(
            {
                type: "ProxyError",
                title: "Backend Not Configured",
                status: 500,
                detail: "BACKEND_URL no está configurada.",
            },
            { status: 500 }
        )
    }

    const { path } = await params
    const subpath = path ? path.join("/") : ""
    const search = req.nextUrl.search || ""
    const targetUrl = `${BACKEND_URL}/api/v1/${subpath}${search}`

    const method = req.method
    const headers: Record<string, string> = {}

    req.headers.forEach((val, key) => {
        if (!HOP_BY_HOP_REQ_HEADERS.has(key.toLowerCase())) {
            headers[key] = val
        }
    })

    const bodyBuffer =
        req.body && method !== "GET" && method !== "HEAD"
            ? Buffer.from(await req.arrayBuffer())
            : undefined

    const isAiRoute = /(^|\/)ai(\/|$)/.test(subpath)
    const idleTimeoutMs = isAiRoute ? AI_IDLE_TIMEOUT_MS : IDLE_TIMEOUT_MS

    const maxAttempts = IDEMPOTENT_METHODS.has(method.toUpperCase()) ? 3 : 1

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
            return await forwardOnce(targetUrl, method, headers, bodyBuffer, idleTimeoutMs)
        } catch (err) {
            const error = err as NodeJS.ErrnoException
            const isTransient = Boolean(error?.code && TRANSIENT_NETWORK_CODES.has(error.code))

            if (isTransient && attempt < maxAttempts) {
                await delay(350 * attempt)
                continue
            }

            const message = error?.message || "Unknown upstream error"
            const isTimeout = message.includes("timed out")
            console.error(`[Proxy Error] ${method} ${targetUrl}:`, message)

            return NextResponse.json(
                {
                    type: isTimeout ? "GatewayTimeout" : "ProxyError",
                    title: isTimeout ? "Backend Timeout" : "Backend Connection Error",
                    status: isTimeout ? 504 : 502,
                    detail: message,
                },
                { status: isTimeout ? 504 : 502 }
            )
        }
    }

    return NextResponse.json(
        {
            type: "ProxyError",
            title: "Backend Connection Error",
            status: 502,
            detail: "Upstream request failed",
        },
        { status: 502 }
    )
}

export const GET = handleProxy
export const POST = handleProxy
export const PUT = handleProxy
export const PATCH = handleProxy
export const DELETE = handleProxy
export const HEAD = handleProxy
export const OPTIONS = handleProxy
