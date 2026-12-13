/**
 * Configuración central de la API del Backend.
 * Permite cambiar la URL base mediante variables de entorno (NEXT_PUBLIC_API_URL).
 */

const DEFAULT_API_URL = "/api/v1"

export const API_CONFIG = {
    /**
     * URL base del backend. Si no está definida en .env, usa DEFAULT_API_URL.
     * Se eliminan barras diagonales finales para consistencia al concatenar endpoints.
     */
    BASE_URL: (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/+$/, ""),

    /**
     * Define si se deben usar mocks de MSW en desarrollo.
     */
    USE_MOCKS: process.env.NEXT_PUBLIC_USE_MOCKS === "true",

    /**
     * Tiempo de espera por defecto en milisegundos (30 segundos).
     */
    TIMEOUT_MS: 30000,

    /**
     * Headers predeterminados para las peticiones JSON.
     */
    DEFAULT_HEADERS: {
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
} as const
