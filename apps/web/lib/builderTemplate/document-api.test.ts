import { beforeEach, describe, expect, it, vi } from "vitest"

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn() }))
vi.mock("@/lib/api", () => ({ apiClient: client }))

import { documentApi, planApi, toPlan, toTemplate, toVersion, type ClassPlanDto, type DocumentSummaryDto, type DocumentVersionDto } from "./document-api"

const summary = (over: Partial<DocumentSummaryDto> = {}): DocumentSummaryDto => ({
    id: "abc123",
    name: "Plan de clase",
    description: null,
    category: null,
    kind: "Guia",
    generationStrategy: "Periodico",
    isArchived: false,
    archivedAtUtc: null,
    createdByUserId: "user-1",
    createdByName: "Andrés",
    createdAtUtc: "2026-12-14T10:00:00Z",
    lastModifiedAtUtc: null,
    hasPublishedVersion: true,
    publishedVersionNumber: 1,
    hasDraftVersion: false,
    draftVersionNumber: null,
    ...over,
})

const planDto = (over: Partial<ClassPlanDto> = {}): ClassPlanDto => ({
    id: "plan1",
    classId: "class1",
    templateId: "abc123",
    templateName: "Plan de clase",
    templateVersionId: "ver1",
    templateVersionNumber: 1,
    title: "Planeación 1",
    academicPeriodId: null,
    status: "EnProgreso",
    values: null,
    createdByUserId: "user-1",
    createdAtUtc: "2026-12-14T10:00:00Z",
    lastModifiedAtUtc: null,
    finishedAtUtc: null,
    ...over,
})

describe("toTemplate", () => {
    it("traduce el documento del backend", () => {
        const t = toTemplate(summary())
        expect(t).toMatchObject({ id: "abc123", nanoId: "abc123", nombre: "Plan de clase", tipo: "guia", generationStrategy: "periodico", creadoPorId: "user-1", archivado: false, tienePublicada: true, tieneBorrador: false })
        expect(t.descripcion).toBeUndefined()
        expect(t.categoria).toBeUndefined()
    })

    it("usa la fecha de creación si nunca se modificó", () => {
        expect(toTemplate(summary()).modificadoEn).toBe("2026-12-14T10:00:00Z")
        expect(toTemplate(summary({ lastModifiedAtUtc: "2026-12-15T08:00:00Z" })).modificadoEn).toBe("2026-12-15T08:00:00Z")
    })

    it("acepta cualquier mayúscula en los enums y cae a valores seguros si no los conoce", () => {
        expect(toTemplate(summary({ kind: "TALLER", generationStrategy: "unico" }))).toMatchObject({ tipo: "taller", generationStrategy: "unico" })
        expect(toTemplate(summary({ kind: "Otro", generationStrategy: "Raro" }))).toMatchObject({ tipo: "formato", generationStrategy: "unico" })
    })

    it("marca los archivados", () => {
        expect(toTemplate(summary({ isArchived: true })).archivado).toBe(true)
    })
})

describe("toVersion", () => {
    const dto = (over: Partial<DocumentVersionDto> = {}): DocumentVersionDto => ({
        id: "ver1",
        templateId: "abc123",
        versionNumber: 2,
        status: "Published",
        content: { id: "root", type: "section", children: [], props: {}, style: {}, placement: { row: 1, column: 1, rowSpan: 1, colSpan: 12 } } as never,
        canvas: { layout: "flow" } as never,
        variables: null,
        createdByUserId: "user-1",
        createdAtUtc: "2026-12-14T10:00:00Z",
        publishedAtUtc: "2026-12-14T11:00:00Z",
        archivedAtUtc: null,
        ...over,
    })

    it("pasa el contenido a root y el estado a minúsculas", () => {
        const v = toVersion(dto())
        expect(v).toMatchObject({ id: "ver1", templateId: "abc123", versionNumber: 2, status: "published", publishedAt: "2026-12-14T11:00:00Z" })
        expect(v.root.id).toBe("root")
        expect(v.variables).toEqual([])
        expect(v.archivedAt).toBeUndefined()
    })

    it("un estado desconocido se trata como borrador", () => {
        expect(toVersion(dto({ status: "Rara" })).status).toBe("draft")
    })
})

describe("toPlan", () => {
    it("traduce los estados de la planeación", () => {
        expect(toPlan(planDto({ status: "Pendiente" })).status).toBe("pendiente")
        expect(toPlan(planDto({ status: "EnProgreso" })).status).toBe("en_progreso")
        expect(toPlan(planDto({ status: "Finalizada" })).status).toBe("finalizada")
        expect(toPlan(planDto({ status: "Desconocido" })).status).toBe("pendiente")
    })

    it("completa lo que el backend deja vacío", () => {
        const p = toPlan(planDto())
        expect(p).toMatchObject({ versionId: "ver1", periodId: null, values: {}, updatedAt: "2026-12-14T10:00:00Z" })
        expect(p.finishedAt).toBeUndefined()
    })
})

describe("peticiones al backend", () => {
    beforeEach(() => vi.clearAllMocks())

    it("create envía el tipo y la estrategia con el nombre que espera el backend", async () => {
        client.post.mockResolvedValue({ template: summary(), version: { ...summary(), id: "ver1", templateId: "abc123", versionNumber: 1, status: "Draft", content: {}, canvas: {}, variables: null, createdByUserId: "u", createdAtUtc: "x", publishedAtUtc: null, archivedAtUtc: null } })
        await documentApi.create({ nombre: "Taller", tipo: "taller", generationStrategy: "informativo", root: {} as never, canvas: {} as never })
        const [url, body] = client.post.mock.calls[0]!
        expect(url).toBe("/document-templates")
        expect(body).toMatchObject({ name: "Taller", kind: "Taller", generationStrategy: "Informativo", variables: [] })
    })

    it("update solo envía lo que cambió", async () => {
        client.put.mockResolvedValue(summary())
        await documentApi.update("abc123", { nombre: "Nuevo", tipo: "tarea" })
        expect(client.put).toHaveBeenCalledWith("/document-templates/abc123", { name: "Nuevo", kind: "Tarea" })
    })

    it("list pide los archivados solo cuando se piden", async () => {
        client.get.mockResolvedValue({ items: [summary()], page: 1, pageSize: 100, totalCount: 1 })
        await documentApi.list({ includeArchived: true, kind: "guia" })
        expect(client.get.mock.calls[0]![1]).toEqual({ params: { kind: "Guia", search: undefined, category: undefined, includeArchived: true, pageSize: 100 } })
    })

    it("restaurar y archivar usan sus rutas", async () => {
        client.post.mockResolvedValue(summary())
        await documentApi.unarchive("abc123")
        await documentApi.archive("abc123")
        expect(client.post.mock.calls.map((c) => c[0])).toEqual(["/document-templates/abc123/unarchive", "/document-templates/abc123/archive"])
    })

    it("la planeación se crea con el periodo del backend y cambia de estado con su nombre", async () => {
        client.post.mockResolvedValue(planDto())
        client.put.mockResolvedValue(planDto({ status: "Finalizada" }))
        await planApi.create("class1", { templateId: "abc123", title: "Planeación 1", periodId: "per1" })
        expect(client.post).toHaveBeenCalledWith("/classes/class1/plans", { templateId: "abc123", title: "Planeación 1", academicPeriodId: "per1" })
        const plan = await planApi.update("class1", "plan1", { status: "finalizada" })
        expect(client.put.mock.calls[0]![1]).toMatchObject({ status: "Finalizada" })
        expect(plan.status).toBe("finalizada")
    })

    it("las planeaciones se listan de la más reciente a la más antigua", async () => {
        client.get.mockResolvedValue([planDto({ id: "a", createdAtUtc: "2026-12-01T00:00:00Z" }), planDto({ id: "b", createdAtUtc: "2026-12-10T00:00:00Z" })])
        expect((await planApi.list("class1")).map((p) => p.id)).toEqual(["b", "a"])
    })
})
