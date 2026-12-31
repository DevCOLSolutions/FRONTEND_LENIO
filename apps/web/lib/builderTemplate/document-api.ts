import { apiClient } from "@/lib/api"
import type { Template, TemplateGenerationStrategy, TemplateKind } from "@/types/builderTemplate/template"
import type { TemplateVersion, TemplateVersionStatus } from "@/types/builderTemplate/template-version"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import type { TemplateVariable } from "@/types/builderTemplate/template-variable"
import type { TemplateFieldValueData, TemplateInstanceStatus } from "@/types/builderTemplate/template-instance"
import type { ClassPlan } from "@/types/planning"

/**
 * Cliente de la API de documentos de Lenio Lab (documentos, versiones y planeaciones de clase).
 * Traduce entre los nombres del backend (inglés, enums en PascalCase) y los tipos del frontend.
 */

/* ───────── Contratos del backend ───────── */

export interface DocumentSummaryDto {
    id: string
    name: string
    description: string | null
    category: string | null
    kind: string
    generationStrategy: string
    isArchived: boolean
    archivedAtUtc: string | null
    createdByUserId: string
    createdByName: string
    createdAtUtc: string
    lastModifiedAtUtc: string | null
    hasPublishedVersion: boolean
    publishedVersionNumber: number | null
    hasDraftVersion: boolean
    draftVersionNumber: number | null
    /** Id del nodo que lo representa en el repositorio. */
    repositoryNodePublicId?: string | null
}

export interface DocumentVersionDto {
    id: string
    templateId: string
    versionNumber: number
    status: string
    content: TemplateNode
    canvas: TemplateCanvas
    variables: TemplateVariable[] | null
    createdByUserId: string
    createdAtUtc: string
    publishedAtUtc: string | null
    archivedAtUtc: string | null
}

interface DocumentWithVersionDto {
    template: DocumentSummaryDto
    version: DocumentVersionDto
}

interface PagedDto<T> {
    items: T[]
    page: number
    pageSize: number
    totalCount: number
}

export interface ClassPlanDto {
    id: string
    classId: string
    templateId: string
    templateName: string
    templateVersionId: string
    templateVersionNumber: number
    title: string
    academicPeriodId: string | null
    status: string
    values: Record<string, TemplateFieldValueData> | null
    createdByUserId: string
    createdAtUtc: string
    lastModifiedAtUtc: string | null
    finishedAtUtc: string | null
}

/* ───────── Enums ───────── */

const KIND_TO_API: Record<TemplateKind, string> = { formato: "Formato", guia: "Guia", taller: "Taller", tarea: "Tarea", boletin: "Boletin" }
const STRATEGY_TO_API: Record<TemplateGenerationStrategy, string> = { informativo: "Informativo", periodico: "Periodico", unico: "Unico" }
const PLAN_STATUS_TO_API: Record<TemplateInstanceStatus, string> = { pendiente: "Pendiente", en_progreso: "EnProgreso", finalizada: "Finalizada" }
const PLAN_STATUS_FROM_API: Record<string, TemplateInstanceStatus> = { pendiente: "pendiente", enprogreso: "en_progreso", finalizada: "finalizada" }

const KINDS: TemplateKind[] = ["formato", "guia", "taller", "tarea", "boletin"]
const STRATEGIES: TemplateGenerationStrategy[] = ["informativo", "periodico", "unico"]
const VERSION_STATUSES: TemplateVersionStatus[] = ["draft", "review", "approved", "published", "archived"]

/* ───────── Mapeos ───────── */

/** Documento del backend con lo que además se necesita para pintar tarjetas y listas. */
export interface DocumentSummary extends Template {
    /** Id de quien lo creó, para saber si la persona actual puede gestionarlo. */
    creadoPorId: string
    archivado: boolean
    tienePublicada: boolean
    tieneBorrador: boolean
    /** Id de su nodo en el repositorio: con él se marca como favorito y se mueve. */
    nodoRepositorioId?: string | null
}

export function toTemplate(dto: DocumentSummaryDto, organizationId = ""): DocumentSummary {
    const kind = dto.kind.toLowerCase() as TemplateKind
    const strategy = dto.generationStrategy.toLowerCase() as TemplateGenerationStrategy
    return {
        id: dto.id,
        nanoId: dto.id,
        organizationId,
        nombre: dto.name,
        descripcion: dto.description ?? undefined,
        categoria: dto.category ?? undefined,
        tipo: KINDS.includes(kind) ? kind : "formato",
        generationStrategy: STRATEGIES.includes(strategy) ? strategy : "unico",
        creadoEn: dto.createdAtUtc,
        creadoPor: dto.createdByName,
        creadoPorId: dto.createdByUserId,
        modificadoEn: dto.lastModifiedAtUtc ?? dto.createdAtUtc,
        archivado: dto.isArchived,
        tienePublicada: dto.hasPublishedVersion,
        tieneBorrador: dto.hasDraftVersion,
        nodoRepositorioId: dto.repositoryNodePublicId ?? null,
    }
}

export function toVersion(dto: DocumentVersionDto): TemplateVersion {
    const status = dto.status.toLowerCase() as TemplateVersionStatus
    return {
        id: dto.id,
        templateId: dto.templateId,
        versionNumber: dto.versionNumber,
        status: VERSION_STATUSES.includes(status) ? status : "draft",
        root: dto.content,
        canvas: dto.canvas,
        variables: dto.variables ?? [],
        createdAt: dto.createdAtUtc,
        createdBy: dto.createdByUserId,
        publishedAt: dto.publishedAtUtc ?? undefined,
        archivedAt: dto.archivedAtUtc ?? undefined,
    }
}

export function toPlan(dto: ClassPlanDto): ClassPlan {
    return {
        id: dto.id,
        classId: dto.classId,
        templateId: dto.templateId,
        templateName: dto.templateName,
        versionId: dto.templateVersionId,
        title: dto.title,
        periodId: dto.academicPeriodId,
        status: PLAN_STATUS_FROM_API[dto.status.toLowerCase()] ?? "pendiente",
        values: dto.values ?? {},
        createdAt: dto.createdAtUtc,
        updatedAt: dto.lastModifiedAtUtc ?? dto.createdAtUtc,
        finishedAt: dto.finishedAtUtc ?? undefined,
    }
}

/* ───────── Documentos ───────── */

const BASE = "/document-templates"

export interface ListDocumentsParams {
    kind?: TemplateKind
    search?: string
    category?: string
    includeArchived?: boolean
}

export interface CreateDocumentInput {
    nombre: string
    descripcion?: string
    categoria?: string
    tipo: TemplateKind
    generationStrategy: TemplateGenerationStrategy
    root: TemplateNode
    canvas: TemplateCanvas
    variables?: TemplateVariable[]
    /** Carpeta del repositorio donde nace; si falta, va a la raíz. */
    parentNodeId?: string | null
}

export const documentApi = {
    async list(params: ListDocumentsParams = {}): Promise<DocumentSummary[]> {
        const result = await apiClient.get<PagedDto<DocumentSummaryDto>>(BASE, {
            params: {
                kind: params.kind ? KIND_TO_API[params.kind] : undefined,
                search: params.search,
                category: params.category,
                includeArchived: params.includeArchived,
                pageSize: 100,
            },
        })
        return result.items.map((d) => toTemplate(d))
    },

    async get(templateId: string): Promise<DocumentSummary> {
        return toTemplate(await apiClient.get<DocumentSummaryDto>(`${BASE}/${templateId}`))
    },

    async create(input: CreateDocumentInput): Promise<{ template: DocumentSummary; version: TemplateVersion }> {
        const result = await apiClient.post<DocumentWithVersionDto>(BASE, {
            name: input.nombre,
            description: input.descripcion,
            category: input.categoria,
            kind: KIND_TO_API[input.tipo],
            generationStrategy: STRATEGY_TO_API[input.generationStrategy],
            content: input.root,
            canvas: input.canvas,
            variables: input.variables ?? [],
            parentNodePublicId: input.parentNodeId ?? undefined,
        })
        return { template: toTemplate(result.template), version: toVersion(result.version) }
    },

    async update(
        templateId: string,
        changes: Partial<Pick<Template, "nombre" | "descripcion" | "categoria" | "tipo" | "generationStrategy">>
    ): Promise<DocumentSummary> {
        const body: Record<string, unknown> = {}
        if (changes.nombre !== undefined) body.name = changes.nombre
        if (changes.descripcion !== undefined) body.description = changes.descripcion
        if (changes.categoria !== undefined) body.category = changes.categoria
        if (changes.tipo !== undefined) body.kind = KIND_TO_API[changes.tipo]
        if (changes.generationStrategy !== undefined) body.generationStrategy = STRATEGY_TO_API[changes.generationStrategy]
        return toTemplate(await apiClient.put<DocumentSummaryDto>(`${BASE}/${templateId}`, body))
    },

    /** El documento como lo guarda un archivo `.lenio` (el JSON ya viene sin envoltura). */
    async download(templateId: string): Promise<unknown> {
        return apiClient.get<unknown>(`${BASE}/${templateId}/download`)
    },

    async duplicate(templateId: string): Promise<DocumentSummary> {
        const result = await apiClient.post<DocumentWithVersionDto>(`${BASE}/${templateId}/duplicate`)
        return toTemplate(result.template)
    },

    async remove(templateId: string): Promise<void> {
        await apiClient.delete(`${BASE}/${templateId}`)
    },

    async archive(templateId: string): Promise<DocumentSummary> {
        return toTemplate(await apiClient.post<DocumentSummaryDto>(`${BASE}/${templateId}/archive`))
    },

    async unarchive(templateId: string): Promise<DocumentSummary> {
        return toTemplate(await apiClient.post<DocumentSummaryDto>(`${BASE}/${templateId}/unarchive`))
    },

    async versions(templateId: string): Promise<TemplateVersion[]> {
        const result = await apiClient.get<DocumentVersionDto[]>(`${BASE}/${templateId}/versions`)
        return result.map(toVersion)
    },

    async published(templateId: string): Promise<TemplateVersion> {
        return toVersion(await apiClient.get<DocumentVersionDto>(`${BASE}/${templateId}/versions/published`))
    },

    async saveDraft(templateId: string, root: TemplateNode, canvas: TemplateCanvas, variables: TemplateVariable[]): Promise<TemplateVersion> {
        return toVersion(await apiClient.put<DocumentVersionDto>(`${BASE}/${templateId}/draft`, { content: root, canvas, variables }))
    },

    async publish(templateId: string, versionId: string): Promise<TemplateVersion> {
        return toVersion(await apiClient.post<DocumentVersionDto>(`${BASE}/${templateId}/versions/${versionId}/publish`))
    },
}

/* ───────── Planeaciones de clase ───────── */

export const planApi = {
    async list(classId: string): Promise<ClassPlan[]> {
        const result = await apiClient.get<ClassPlanDto[]>(`/classes/${classId}/plans`)
        return result.map(toPlan).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    },

    async get(classId: string, planId: string): Promise<ClassPlan> {
        return toPlan(await apiClient.get<ClassPlanDto>(`/classes/${classId}/plans/${planId}`))
    },

    async create(classId: string, input: { templateId: string; title: string; periodId: string | null }): Promise<ClassPlan> {
        return toPlan(
            await apiClient.post<ClassPlanDto>(`/classes/${classId}/plans`, {
                templateId: input.templateId,
                title: input.title,
                academicPeriodId: input.periodId,
            })
        )
    },

    async update(
        classId: string,
        planId: string,
        changes: { values?: Record<string, TemplateFieldValueData>; title?: string; status?: TemplateInstanceStatus }
    ): Promise<ClassPlan> {
        return toPlan(
            await apiClient.put<ClassPlanDto>(`/classes/${classId}/plans/${planId}`, {
                values: changes.values,
                title: changes.title,
                status: changes.status ? PLAN_STATUS_TO_API[changes.status] : undefined,
            })
        )
    },

    async remove(classId: string, planId: string): Promise<void> {
        await apiClient.delete(`/classes/${classId}/plans/${planId}`)
    },

    /** Documento elegido para las planeaciones de la clase y su versión publicada (o vacío). */
    async getTemplate(classId: string): Promise<{ template: DocumentSummary | null; publishedVersion: TemplateVersion | null }> {
        const result = await apiClient.get<{ template: DocumentSummaryDto | null; publishedVersion: DocumentVersionDto | null }>(
            `/classes/${classId}/planning-template`
        )
        return {
            template: result.template ? toTemplate(result.template) : null,
            publishedVersion: result.publishedVersion ? toVersion(result.publishedVersion) : null,
        }
    },

    async setTemplate(classId: string, templateId: string | null): Promise<void> {
        await apiClient.put(`/classes/${classId}/planning-template`, { templateId })
    },
}
