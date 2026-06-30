export function formatDate(isoDate: string): string {
    const date = new Date(isoDate)
    return date.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
    })
}

