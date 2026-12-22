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

export type { TemplateKind } from "@/types/builderTemplate/template"
import type { TemplateKind } from "@/types/builderTemplate/template"

export type TemplateStatus = "borrador" | "publicado" | "archivado"

export interface FormTemplate {
  id: string
  nanoId: string
  title: string
  description: string
  category: TemplateCategory
  categoryLabel: string
  generationStrategy?: TemplateGenerationStrategy
  kind?: TemplateKind
  status: TemplateStatus
  author: string
  /** Si la persona actual puede editarlo, publicarlo y eliminarlo. */
  canManage?: boolean
  archived?: boolean
  /** Id de su nodo en el repositorio (favoritos). */
  repositoryNodeId?: string | null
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

