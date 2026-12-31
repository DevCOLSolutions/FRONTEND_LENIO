/** Qué clase de documento es: un formato, una guía, un taller, una tarea, un boletín... */
export type TemplateKind = "formato" | "guia" | "taller" | "tarea" | "boletin"

export type TemplateGenerationStrategy = "informativo" | "periodico" | "unico"

export interface Template {
    id: string
    nanoId: string // para URLs: /formatos/{nanoId}
    organizationId: string
    nombre: string
    descripcion?: string
    categoria?: string // "ISO", "Convivencia", "Académico"...

    /** Clase de documento; los anteriores a este campo se tratan como formatos. */
    tipo?: TemplateKind

    generationStrategy: TemplateGenerationStrategy

    creadoEn: string
    creadoPor: string
    modificadoEn: string
}