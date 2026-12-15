/**
 * Interfaz conforme con el estándar RFC 7807 (Problem Details for HTTP APIs).
 */
export interface ProblemDetails {
    type?: string
    title?: string
    status: number
    detail?: string
    instance?: string
    code?: string
    errors?: Record<string, string[]>
    [key: string]: unknown
}

/**
 * Cuerpo de error extendido: añade los mensajes alternativos comunes
 * (`message`, `error`) que suelen devolver proxies o gateways.
 */
export interface ApiErrorData extends ProblemDetails {
    message?: string
    error?: string
}

/**
 * Clase personalizada para manejar errores de la API HTTP conforme a RFC 7807 ProblemDetails.
 */
export class ApiError extends Error {
    readonly status: number
    readonly statusText: string
    readonly data?: ApiErrorData
    readonly url: string
    readonly type?: string
    readonly title?: string
    readonly detail?: string
    readonly instance?: string
    readonly code?: string
    readonly validationErrors?: Record<string, string[]>

    constructor({
        message,
        status,
        statusText,
        data,
        url,
        code,
    }: {
        message: string
        status: number
        statusText: string
        data?: unknown
        url: string
        code?: string
    }) {
        let extractedDetail: string | undefined
        let extractedTitle: string | undefined
        let extractedType: string | undefined
        let extractedInstance: string | undefined
        let extractedCode: string | undefined = code
        let extractedValidationErrors: Record<string, string[]> | undefined

        if (data && typeof data === "object") {
            const pd = data as ApiErrorData
            extractedDetail = pd.detail || pd.message || pd.error
            extractedTitle = pd.title
            extractedType = pd.type
            extractedInstance = pd.instance
            extractedCode = extractedCode || pd.code || pd.error || pd.title
            extractedValidationErrors = pd.errors
        } else if (typeof data === "string") {
            extractedDetail = data
        }

        // Si existen errores de validación de campos, formatearlos con precisión
        let validationSummary = ""
        if (extractedValidationErrors && typeof extractedValidationErrors === "object") {
            const lines: string[] = []
            for (const [key, val] of Object.entries(extractedValidationErrors)) {
                if (Array.isArray(val)) {
                    lines.push(`${key}: ${val.join(", ")}`)
                } else if (val) {
                    lines.push(`${key}: ${String(val)}`)
                }
            }
            if (lines.length > 0) {
                validationSummary = lines.join(" • ")
            }
        }

        // Prioridad del mensaje exacto: errores de validación -> detail -> title con mensaje -> message -> default
        const finalMessage =
            validationSummary ||
            extractedDetail ||
            (extractedTitle && extractedTitle !== "One or more validation errors occurred." ? extractedTitle : "") ||
            (message && !message.startsWith("Error HTTP") ? message : "") ||
            extractedTitle ||
            `Error HTTP ${status}`

        super(finalMessage)
        this.name = "ApiError"
        this.status = status
        this.statusText = statusText
        this.data = data as ApiErrorData
        this.url = url
        this.type = extractedType
        this.title = extractedTitle
        this.detail = extractedDetail || validationSummary
        this.instance = extractedInstance
        this.code = extractedCode
        this.validationErrors = extractedValidationErrors

        Object.setPrototypeOf(this, ApiError.prototype)
    }

    get isUnauthorized(): boolean {
        return this.status === 401
    }

    get isForbidden(): boolean {
        return this.status === 403
    }

    get isNotFound(): boolean {
        return this.status === 404
    }

    get isValidationError(): boolean {
        return this.status === 422 || this.status === 400 || !!this.validationErrors
    }

    get isServerError(): boolean {
        return this.status >= 500
    }
}

/**
 * True si lo pedido no existe: el servidor respondió 404, o 400 porque el código de la URL no tiene un formato
 * válido (un enlace roto o escrito a mano). Para la persona es lo mismo: ese recurso no existe.
 */
export function isNotFoundError(error: unknown): boolean {
    if (!(error instanceof ApiError)) return false
    if (error.status === 404) return true
    return error.status === 400 && [error.code, error.title, error.detail, error.message].some((text) => text?.includes("PublicId.InvalidFormat"))
}
