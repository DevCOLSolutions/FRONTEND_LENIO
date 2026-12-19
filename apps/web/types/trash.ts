/** Lo que puede haber en la papelera del espacio. */
export type TrashKind = "academicYear" | "class" | "classAssignment" | "repositoryNode"

export interface TrashItem {
    kind: TrashKind
    id: string
    name: string
    /** Texto corto que ubica el elemento (la clase de una tarea, la ruta de un archivo…). */
    context: string
    deletedAtUtc: string | null
    purgeScheduledAtUtc: string | null
    daysRemaining: number
    deletedBy: { id: string; name: string } | null
    /** Para pintar el elemento con lo suyo: el color y el ícono de la clase, o el tipo de archivo. Pueden faltar. */
    nodeType?: string | null
    paletteId?: string | null
    colorHex?: string | null
    iconId?: string | null
    mimeType?: string | null
    extension?: string | null
    origin?: string | null
}
