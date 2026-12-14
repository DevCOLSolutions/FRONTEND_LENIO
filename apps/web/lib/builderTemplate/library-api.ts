import { apiClient } from "@/lib/api"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { ComponentLibraryCategory, ComponentLibraryItem, ComponentLibraryScope } from "@/types/builderTemplate/component-library"

/** Biblioteca de secciones reutilizables de Lenio Lab (alcance personal u organización). */

export interface LibrarySectionSummaryDto {
    id: string
    name: string
    description: string | null
    scope: string
    category: string
    createdByUserId: string
    createdByName: string
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface LibrarySectionDetailDto extends LibrarySectionSummaryDto {
    content: TemplateNode
}

interface PagedDto<T> {
    items: T[]
    page: number
    pageSize: number
    totalCount: number
}

const SCOPES: ComponentLibraryScope[] = ["personal", "organization"]
const CATEGORIES: ComponentLibraryCategory[] = ["general", "institutional", "academic", "administrative", "quality", "iso"]

const SCOPE_TO_API: Record<ComponentLibraryScope, string> = { personal: "Personal", organization: "Organization", system: "Organization" }
const CATEGORY_TO_API: Record<ComponentLibraryCategory, string> = {
    general: "General",
    institutional: "Institutional",
    academic: "Academic",
    administrative: "Administrative",
    quality: "Quality",
    iso: "Iso",
}

/** Lo que el backend sabe de una sección; `rootNode` llega solo en el detalle. */
export type LibrarySummary = Omit<ComponentLibraryItem, "rootNode">

export function toLibrarySummary(dto: LibrarySectionSummaryDto): LibrarySummary {
    const scope = dto.scope.toLowerCase() as ComponentLibraryScope
    const category = dto.category.toLowerCase() as ComponentLibraryCategory
    return {
        id: dto.id,
        nanoId: dto.id,
        nombre: dto.name,
        descripcion: dto.description ?? undefined,
        scope: SCOPES.includes(scope) ? scope : "personal",
        category: CATEGORIES.includes(category) ? category : "general",
        creadoPor: dto.createdByName,
        creadoPorId: dto.createdByUserId,
        creadoEn: dto.createdAtUtc,
        modificadoEn: dto.lastModifiedAtUtc ?? dto.createdAtUtc,
    }
}

export function toLibraryItem(dto: LibrarySectionDetailDto): ComponentLibraryItem {
    return { ...toLibrarySummary(dto), rootNode: dto.content }
}

export interface CreateLibrarySectionInput {
    nombre: string
    descripcion?: string
    scope: ComponentLibraryScope
    category: ComponentLibraryCategory
    rootNode: TemplateNode
}

const BASE = "/library-sections"

export const libraryApi = {
    async list(): Promise<LibrarySummary[]> {
        const result = await apiClient.get<PagedDto<LibrarySectionSummaryDto>>(BASE, { params: { pageSize: 100 } })
        return result.items.map(toLibrarySummary)
    },

    async get(sectionId: string): Promise<ComponentLibraryItem> {
        return toLibraryItem(await apiClient.get<LibrarySectionDetailDto>(`${BASE}/${sectionId}`))
    },

    async create(input: CreateLibrarySectionInput): Promise<ComponentLibraryItem> {
        return toLibraryItem(
            await apiClient.post<LibrarySectionDetailDto>(BASE, {
                name: input.nombre,
                description: input.descripcion,
                scope: SCOPE_TO_API[input.scope],
                category: CATEGORY_TO_API[input.category],
                content: input.rootNode,
            })
        )
    },

    async remove(sectionId: string): Promise<void> {
        await apiClient.delete(`${BASE}/${sectionId}`)
    },
}
