import { normalizeText } from "@/lib/normalizeText"
import type { Clase } from "@/types/classes"

/**
 * Clases a las que se puede trasladar desde otra: solo las activas del mismo grado y del mismo año.
 * Si no se sabe el grado de la clase de origen, no se ofrece ninguna.
 */
export function transferDestinations(classes: Clase[], currentClaseId?: string) {
    const current = classes.find((c) => c.id === currentClaseId || c.nanoId === currentClaseId)
    const key = (c: Clase) => normalizeText(c.grado || "").trim().toLowerCase()
    if (!current || !key(current)) return []

    return classes.filter(
        (c) => c !== current && c.estado !== "archivada" && key(c) === key(current) && c.año === current.año
    )
}
