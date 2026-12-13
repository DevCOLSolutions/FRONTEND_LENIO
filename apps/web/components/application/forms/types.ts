export type TemplateCategory =
  | "plan_clase"
  | "rubrica"
  | "guia_taller"
  | "examen"
  | "informe"
  | "institucional"
  | "comunicacion"
  | "administrativa"

export type TemplateGenerationStrategy = "informativo" | "periodico" | "unico"
export type Frecuencia = "semanal" | "mensual" | "bimestral" | "personalizada"

export type TemplateStatus = "borrador" | "publicado" | "archivado"

export interface FormTemplate {
  id: string
  nanoId: string
  title: string
  description: string
  category: TemplateCategory
  categoryLabel: string
  generationStrategy?: TemplateGenerationStrategy
  frecuencia?: Frecuencia
  status: TemplateStatus
  author: string
  courseName?: string
  createdAt: string
  updatedAt: string
  isInstitutional: boolean
  iconName?: string
  color?: string
}

export type FilterCategory =
  | "all"
  | "institucionales"
  | "academicas"
  | "evaluacion"
  | "comunicaciones"
  | "administrativas"
  | "my_formats"
  | "institutional"
  | "drafts"
  | "published"
  | "periodico"
  | "unico"
  | "informativo"

