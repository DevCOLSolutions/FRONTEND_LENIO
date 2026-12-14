export function normalizeText(text: string): string {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
}

/** Limpia espacios y deja la primera letra en mayúscula; el resto del texto no se toca (siglas, nombres propios). */
export function capitalizeFirst(text: string): string {
    const trimmed = text.trim()
    return trimmed.charAt(0).toLocaleUpperCase("es") + trimmed.slice(1)
}
