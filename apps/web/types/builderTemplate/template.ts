export type TemplateGenerationStrategy = "informativo" | "periodico" | "unico"
export type Frecuencia = "semanal" | "mensual" | "bimestral" | "personalizada"

export interface Template {
    id: string
    nanoId: string // para URLs: /formatos/{nanoId}
    organizationId: string
    nombre: string
    descripcion?: string
    categoria?: string // "ISO", "Convivencia", "Académico"...

    generationStrategy: TemplateGenerationStrategy
    frecuencia?: Frecuencia // solo si generationStrategy === "periodico"

    creadoEn: string
    creadoPor: string
    modificadoEn: string
}