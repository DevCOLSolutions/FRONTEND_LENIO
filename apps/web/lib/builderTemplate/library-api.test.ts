import { beforeEach, describe, expect, it, vi } from "vitest"

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }))
vi.mock("@/lib/api", () => ({ apiClient: client }))

import { libraryApi, toLibraryItem, toLibrarySummary, type LibrarySectionDetailDto, type LibrarySectionSummaryDto } from "./library-api"

const summary = (over: Partial<LibrarySectionSummaryDto> = {}): LibrarySectionSummaryDto => ({
    id: "s7t8u9v0w1x2",
    name: "Encabezado Institucional",
    description: "Membrete oficial",
    scope: "Organization",
    category: "Institutional",
    createdByUserId: "usr_1",
    createdByName: "Ana Pérez",
    createdAtUtc: "2026-12-14T23:39:00Z",
    lastModifiedAtUtc: null,
    ...over,
})

const content = { type: "section", id: "sec_1", children: [] } as never

describe("toLibrarySummary", () => {
    it("traduce alcance y categoría a minúsculas", () => {
        expect(toLibrarySummary(summary())).toMatchObject({
            id: "s7t8u9v0w1x2",
            nanoId: "s7t8u9v0w1x2",
            nombre: "Encabezado Institucional",
            descripcion: "Membrete oficial",
            scope: "organization",
            category: "institutional",
            creadoPor: "Ana Pérez",
            creadoPorId: "usr_1",
            modificadoEn: "2026-12-14T23:39:00Z",
        })
    })

    it("valores desconocidos caen a personal y general", () => {
        expect(toLibrarySummary(summary({ scope: "Otro", category: "Rara", description: null }))).toMatchObject({ scope: "personal", category: "general", descripcion: undefined })
    })
})

describe("toLibraryItem", () => {
    it("el contenido pasa a rootNode", () => {
        const detail: LibrarySectionDetailDto = { ...summary(), content }
        expect(toLibraryItem(detail).rootNode).toBe(content)
    })
})

describe("libraryApi", () => {
    beforeEach(() => vi.clearAllMocks())

    it("crea con los nombres que espera el backend", async () => {
        client.post.mockResolvedValue({ ...summary(), content })
        await libraryApi.create({ nombre: "Mi sección", scope: "personal", category: "academic", rootNode: content })
        expect(client.post).toHaveBeenCalledWith("/library-sections", { name: "Mi sección", description: undefined, scope: "Personal", category: "Academic", content })
    })

    it("lista y elimina", async () => {
        client.get.mockResolvedValue({ items: [summary()], page: 1, pageSize: 100, totalCount: 1 })
        expect((await libraryApi.list()).map((s) => s.id)).toEqual(["s7t8u9v0w1x2"])
        await libraryApi.remove("s7t8u9v0w1x2")
        expect(client.delete).toHaveBeenCalledWith("/library-sections/s7t8u9v0w1x2")
    })
})
