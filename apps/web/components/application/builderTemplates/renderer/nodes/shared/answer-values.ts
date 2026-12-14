/** Lista de textos guardada como JSON dentro del valor de un campo (respuestas múltiples, espacios en blanco). */
export function parseStringList(value: unknown): string[] {
    if (typeof value !== "string" || !value) return []
    try {
        const parsed = JSON.parse(value)
        return Array.isArray(parsed) ? parsed.map(String) : []
    } catch {
        return []
    }
}
