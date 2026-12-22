const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/

/** Una fecha "YYYY-MM-DD" se lee como día local; así no se corre un día por la zona horaria. */
function toDate(value: string): Date {
    const match = DATE_ONLY.exec(value)
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    return new Date(value)
}

/** "25 de octubre de 2026" */
export function formatDate(isoDate: string): string {
    return toDate(isoDate).toLocaleDateString("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
    })
}

/** "25 oct"; con el año solo si no es el actual. Para espacios angostos. */
export function formatDateShort(isoDate: string, now = new Date()): string {
    const date = toDate(isoDate)
    const short = `${date.getDate()} ${date.toLocaleDateString("es-CO", { month: "short" }).replace(".", "")}`
    return date.getFullYear() === now.getFullYear() ? short : `${short} ${date.getFullYear()}`
}

export function formatDateTime(isoDate: string): string {
    const date = new Date(isoDate)
    const day = date.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" })
    const time = date.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })
    return `${day}, ${time}`
}

const monthLong = (d: Date) => d.toLocaleDateString("es-CO", { month: "long" })
const monthShort = (d: Date) => d.toLocaleDateString("es-CO", { month: "short" }).replace(".", "")

/**
 * Rango de fechas en texto corto, sin repetir lo que se repite:
 * "21 – 27 de diciembre de 2026", "28 de dic – 3 de ene de 2027", "28 de dic de 2026 – 3 de ene de 2027".
 */
export function formatDateRange(start: string, end: string): string {
    const a = toDate(start)
    const b = toDate(end)
    if (a.getFullYear() !== b.getFullYear()) {
        return `${a.getDate()} de ${monthShort(a)} de ${a.getFullYear()} – ${b.getDate()} de ${monthShort(b)} de ${b.getFullYear()}`
    }
    if (a.getMonth() !== b.getMonth()) {
        return `${a.getDate()} de ${monthShort(a)} – ${b.getDate()} de ${monthShort(b)} de ${b.getFullYear()}`
    }
    if (a.getDate() === b.getDate()) return `${a.getDate()} de ${monthLong(a)} de ${a.getFullYear()}`
    return `${a.getDate()} – ${b.getDate()} de ${monthLong(a)} de ${a.getFullYear()}`
}

/** "martes 8 de diciembre" (sin año: para listas de un mismo periodo). */
export function formatDateWithWeekday(isoDate: string): string {
    const text = toDate(isoDate).toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })
    return text.charAt(0).toUpperCase() + text.slice(1)
}

/** «Guardado a las 3:15 p. m.»; si no fue hoy, con la fecha. */
export function formatSavedAt(isoDate: string, now = new Date()): string {
    const date = new Date(isoDate)
    if (date.toDateString() !== now.toDateString()) return `Guardado el ${formatDateTime(isoDate)}`
    return `Guardado a las ${date.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })}`
}
