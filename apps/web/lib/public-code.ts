/** Código público nuevo: 10 caracteres hexadecimales en minúsculas (por ejemplo `a3f9c21e5b`). */
const NEW_CODE = /^[0-9a-f]{10}$/
/** Código público anterior: 12 caracteres en minúsculas y dígitos (por ejemplo `rkpylfppupe2`). Siguen siendo válidos. */
const LEGACY_CODE = /^[0-9a-z]{12}$/

/** Deja el código como lo espera el servidor: sin espacios y en minúsculas. Un código siempre es texto, nunca un número. */
export function normalizePublicCode(value: string): string {
    return value.trim().toLowerCase()
}

/** Indica si el texto tiene el formato de un código público (nuevo de 10 hex o anterior de 12). */
export function isPublicCode(value: string): boolean {
    const code = normalizePublicCode(value)
    return NEW_CODE.test(code) || LEGACY_CODE.test(code)
}
