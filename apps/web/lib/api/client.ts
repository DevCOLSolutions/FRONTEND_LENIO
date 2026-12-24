import { API_CONFIG } from "@/lib/config/api"
import { ApiError, ProblemDetails } from "./errors"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useIdentityConfirmationStore } from "@/store/identity-confirmation-store"
import { AuthResponse } from "@/types/auth"

export type QueryParams = Record<string, string | number | boolean | undefined | null | (string | number | boolean)[]>

export interface RequestOptions extends Omit<RequestInit, "body"> {
    params?: QueryParams | URLSearchParams
    authToken?: string
    workspaceId?: string
    skipAuthRefresh?: boolean
    /** Ya se pidió confirmar la identidad para esta petición. */
    skipIdentityConfirmation?: boolean
}

/**
 * Convierte un objeto de parámetros en un string de query URL,
 * filtrando valores nulos o indefinidos.
 */
function buildQueryString(params?: QueryParams | URLSearchParams): string {
    if (!params) return ""

    if (params instanceof URLSearchParams) {
        const str = params.toString()
        return str ? `?${str}` : ""
    }

    const searchParams = new URLSearchParams()

    for (const [key, value] of Object.entries(params)) {
        if (value === undefined || value === null || value === "") continue

        if (Array.isArray(value)) {
            for (const item of value) {
                if (item !== undefined && item !== null) {
                    searchParams.append(key, String(item))
                }
            }
        } else {
            searchParams.set(key, String(value))
        }
    }

    const queryString = searchParams.toString()
    return queryString ? `?${queryString}` : ""
}

/**
 * Resuelve la URL completa a partir de un endpoint relativo o absoluto.
 */
function resolveUrl(endpoint: string, params?: QueryParams | URLSearchParams): string {
    const query = buildQueryString(params)

    // Si el endpoint ya es una URL completa (http:// o https://)
    if (/^https?:\/\//i.test(endpoint)) {
        return `${endpoint}${query}`
    }

    // Normalizar barras para concatenar con BASE_URL
    let cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`

    // Si el endpoint ya incluye BASE_URL (ej. /api/v1/...), no duplicarlo
    if (API_CONFIG.BASE_URL && cleanEndpoint.startsWith(API_CONFIG.BASE_URL)) {
        return `${cleanEndpoint}${query}`
    }

    // Si se pasa un endpoint con /api/... cuando BASE_URL ya empieza por /api (ej. /api/v1),
    // remover el /api inicial sobrante para evitar rutas duplicadas como /api/v1/api/...
    if (API_CONFIG.BASE_URL.startsWith("/api") && cleanEndpoint.startsWith("/api/")) {
        cleanEndpoint = cleanEndpoint.slice(4)
    }

    return `${API_CONFIG.BASE_URL}${cleanEndpoint}${query}`
}

/**
 * Procesa la respuesta HTTP y extrae el cuerpo en JSON o texto,
 * lanzando ApiError con soporte RFC 7807 si el status no es exitoso (ok === false).
 */
async function handleResponse<T>(res: Response, url: string): Promise<T> {
    const contentType = res.headers.get("content-type") || ""
    const isJson = contentType.includes("application/json") || contentType.includes("problem+json")

    let data: unknown = null

    if (res.status !== 204) {
        try {
            data = isJson ? await res.json() : await res.text()
        } catch {
            data = null
        }
    }

    if (!res.ok) {
        throw new ApiError({
            message: typeof data === "string" ? data : (data as ProblemDetails)?.detail || `Error HTTP ${res.status}`,
            status: res.status,
            statusText: res.statusText,
            data,
            url,
        })
    }

    // Si la respuesta viene envuelta en el formato estándar { data: ... }
    if (data && typeof data === "object" && "data" in data && Object.keys(data).length <= 3) {
        return (data as { data: T }).data
    }

    return data as T
}

/**
 * Variable para gestionar el refresco de token único (evita peticiones concurrentes duplicadas).
 */
let refreshTokenPromise: Promise<AuthResponse | null> | null = null

/**
 * Ejecuta la renovación silenciosa de tokens vía POST /auth/refresh con cookies HttpOnly.
 */
async function performSilentRefresh(): Promise<AuthResponse | null> {
    if (refreshTokenPromise) {
        return refreshTokenPromise
    }

    refreshTokenPromise = (async () => {
        try {
            const refreshUrl = resolveUrl("/auth/refresh")
            const response = await fetch(refreshUrl, {
                method: "POST",
                headers: {
                    ...API_CONFIG.DEFAULT_HEADERS,
                },
                credentials: "include",
            })

            if (!response.ok) {
                // Refresh token expirado o revocado
                useAuthStore.getState().clearAuth()
                // La página de invitación es pública: ahí la sesión vencida no manda a entrar, lo decide el modal.
                const isPublicPath = typeof window !== "undefined" && (window.location.pathname.startsWith("/auth") || window.location.pathname.startsWith("/invitations"))
                if (typeof window !== "undefined" && !isPublicPath) {
                    window.location.href = "/auth"
                }
                return null
            }

            const rawData = await response.json()
            const data = (rawData && typeof rawData === "object" && "data" in rawData ? rawData.data : rawData) as AuthResponse
            if (data?.accessToken) {
                useAuthStore.getState().setAuth(data)
            }
            return data
        } catch {
            useAuthStore.getState().clearAuth()
            return null
        } finally {
            refreshTokenPromise = null
        }
    })()

    return refreshTokenPromise
}

/**
 * Arma los headers de una petición: JSON por defecto, Bearer token y el espacio de trabajo activo (multi-tenancy).
 */
function buildRequestHeaders(
    endpoint: string,
    options: { headers?: HeadersInit; authToken?: string; workspaceId?: string },
    isFormData: boolean
): Record<string, string> {
    const { headers = {}, authToken, workspaceId } = options
    const requestHeaders: Record<string, string> = {
        ...(isFormData ? {} : API_CONFIG.DEFAULT_HEADERS),
        ...(headers as Record<string, string>),
    }

    // 1. Dual Transport: Inyección de Bearer token si existe
    const token = authToken ?? useAuthStore.getState().accessToken
    if (token) {
        requestHeaders["Authorization"] = `Bearer ${token}`
    }

    // 2. Multi-tenancy: Inyección de Header X-Workspace-Id / x-workspace-id
    let urlWorkspaceId: string | undefined
    if (typeof window !== "undefined") {
        const match = window.location.pathname.match(/\/w\/([^/]+)/)
        if (match && match[1]) {
            urlWorkspaceId = match[1]
        }
    }

    const activeWorkspace = useWorkspaceStore.getState().active
    const user = useAuthStore.getState().user
    const activeWorkspaceId =
        (workspaceId && workspaceId.trim() !== "" ? workspaceId : undefined) ??
        urlWorkspaceId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        activeWorkspace?.id ??
        user?.primaryWorkspaceId

    const isAuthRoute = endpoint.includes("/auth/")
    const isWorkspaceListRoute = endpoint === "/workspaces" || endpoint === "/workspaces/"
    if (activeWorkspaceId && !isAuthRoute && !isWorkspaceListRoute) {
        requestHeaders["X-Workspace-Id"] = activeWorkspaceId
    }

    return requestHeaders
}

/**
 * Realiza una petición HTTP genérica configurada con cookies, headers multi-tenant
 * y mecanismo de recuperación silenciosa ante expiración de token (401).
 */
async function request<T>(endpoint: string, options: RequestOptions & { body?: unknown } = {}): Promise<T> {
    const { params, authToken, workspaceId, skipAuthRefresh, skipIdentityConfirmation, headers = {}, body, credentials = "include", ...customOptions } = options
    const url = resolveUrl(endpoint, params)

    const isFormData = typeof FormData !== "undefined" && body instanceof FormData
    const requestHeaders = buildRequestHeaders(endpoint, { headers, authToken, workspaceId }, isFormData)

    let requestBody = body
    if (body !== undefined && !isFormData && typeof body === "object") {
        requestBody = JSON.stringify(body)
    }

    try {
        const response = await fetch(url, {
            ...customOptions,
            credentials,
            headers: requestHeaders,
            body: requestBody as BodyInit | null,
        })

        return await handleResponse<T>(response, url)
    } catch (error) {
        // Cambio delicado: pedimos el código y, si confirma, repetimos la petición.
        if (error instanceof ApiError && error.code === "Auth.ConfirmationRequired" && !skipIdentityConfirmation) {
            if (await useIdentityConfirmationStore.getState().ask()) {
                return request<T>(endpoint, { ...options, skipIdentityConfirmation: true })
            }
        }

        // 3. Interceptor de Silent Token Refresh ante 401 Unauthorized
        if (error instanceof ApiError && error.isUnauthorized && !skipAuthRefresh) {
            const isExcludedAuthPath =
                endpoint.includes("/auth/login-password") ||
                endpoint.includes("/auth/refresh") ||
                endpoint.includes("/auth/logout") ||
                endpoint.includes("/auth/request-otp") ||
                endpoint.includes("/auth/verify-otp") ||
                endpoint.includes("/auth/google") ||
                endpoint.includes("/auth/2fa/send") ||
                endpoint.includes("/auth/2fa/verify") ||
                endpoint.includes("/auth/password/forgot") ||
                endpoint.includes("/auth/password/reset")

            if (!isExcludedAuthPath) {
                const refreshedAuth = await performSilentRefresh()
                if (refreshedAuth) {
                    // Reintentar la petición original con el nuevo token / cookie
                    return request<T>(endpoint, {
                        ...options,
                        authToken: refreshedAuth.accessToken,
                        skipAuthRefresh: true, // Evitar loop si falla nuevamente
                    })
                }
            }
        }

        throw error
    }
}

/**
 * Cliente HTTP estandarizado de la aplicación.
 * Solo requiere la ruta relativa del endpoint y maneja automáticamente
 * cookies HttpOnly, multi-tenancy y refresco de sesión.
 */
export const apiClient = {
    /**
     * Petición HTTP GET
     */
    get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
        return request<T>(endpoint, { ...options, method: "GET" })
    },

    /**
     * Petición HTTP POST
     */
    post<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
        return request<T>(endpoint, { ...options, method: "POST", body })
    },

    /**
     * Petición HTTP PUT
     */
    put<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
        return request<T>(endpoint, { ...options, method: "PUT", body })
    },

    /**
     * Petición HTTP PATCH
     */
    patch<T>(endpoint: string, body?: unknown, options?: RequestOptions): Promise<T> {
        return request<T>(endpoint, { ...options, method: "PATCH", body })
    },

    /**
     * Petición HTTP DELETE (con soporte opcional de payload JSON)
     */
    delete<T>(endpoint: string, bodyOrOptions?: unknown, options?: RequestOptions): Promise<T> {
        if (bodyOrOptions !== undefined && options !== undefined) {
            return request<T>(endpoint, { ...options, method: "DELETE", body: bodyOrOptions })
        }
        if (
            bodyOrOptions &&
            typeof bodyOrOptions === "object" &&
            !("siblingWeightAdjustments" in bodyOrOptions) &&
            ("workspaceId" in bodyOrOptions || "headers" in bodyOrOptions || "params" in bodyOrOptions)
        ) {
            return request<T>(endpoint, { ...(bodyOrOptions as RequestOptions), method: "DELETE" })
        }
        return request<T>(endpoint, { ...options, method: "DELETE", body: bodyOrOptions })
    },

    /** Descarga un archivo (GET) como Blob. Renueva la sesión una vez si el servidor responde 401. */
    async blob(endpoint: string, options: RequestOptions = {}): Promise<Blob> {
        const { params, authToken, workspaceId, headers = {}, signal } = options
        const url = resolveUrl(endpoint, params)
        const send = (token?: string) =>
            fetch(url, {
                credentials: "include",
                signal,
                headers: buildRequestHeaders(endpoint, { headers, authToken: token ?? authToken, workspaceId }, false),
            })

        let response = await send()
        if (response.status === 401) {
            const refreshed = await performSilentRefresh()
            if (refreshed) response = await send(refreshed.accessToken)
        }
        if (!response.ok) await handleResponse<unknown>(response, url)
        return response.blob()
    },

    /**
     * Petición POST cuya respuesta se lee como flujo (por ejemplo SSE). Devuelve la Response sin consumir el cuerpo.
     * Renueva la sesión una vez si el servidor responde 401.
     */
    async stream(endpoint: string, body: unknown, options: RequestOptions = {}): Promise<Response> {
        const { params, authToken, workspaceId, headers = {}, signal } = options
        const url = resolveUrl(endpoint, params)
        const send = (token?: string) =>
            fetch(url, {
                method: "POST",
                credentials: "include",
                signal,
                headers: { ...buildRequestHeaders(endpoint, { headers: { ...(headers as Record<string, string>), Accept: "text/event-stream" }, authToken: token ?? authToken, workspaceId }, false) },
                body: JSON.stringify(body),
            })

        let response = await send()
        if (response.status === 401) {
            const refreshed = await performSilentRefresh()
            if (refreshed) response = await send(refreshed.accessToken)
        }
        if (!response.ok) await handleResponse<unknown>(response, url)
        return response
    },

    /**
     * Petición para subida de archivos (FormData)
     */
    upload<T>(endpoint: string, formData: FormData, options?: RequestOptions): Promise<T> {
        return request<T>(endpoint, {
            ...options,
            method: "POST",
            body: formData,
        })
    },
}

export default apiClient
