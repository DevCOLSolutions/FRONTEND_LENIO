import { normalizeText } from "@/lib/normalizeText"
import type { Clase } from "@/types/classes"

/**
 * Clases a las que se puede trasladar desde otra: solo las activas del mismo grado, asignatura y año.
 * Si no se sabe el grado o la asignatura de la clase de origen, no se ofrece ninguna.
 */
export function transferDestinations(classes: Clase[], currentClaseId?: string) {
    const current = classes.find((c) => c.id === currentClaseId || c.nanoId === currentClaseId)
    const clean = (value?: string) => normalizeText(value || "").trim().toLowerCase()
    if (!current || !clean(current.grado) || !clean(current.area)) return []

    return classes.filter(
        (c) => c !== current &&
            c.estado !== "archivada" &&
            clean(c.grado) === clean(current.grado) &&
            clean(c.area) === clean(current.area) &&
            c.año === current.año
    )
}
