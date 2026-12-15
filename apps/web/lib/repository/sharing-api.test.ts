import { beforeEach, describe, expect, it, vi } from "vitest"

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn() }))
vi.mock("@/lib/api", () => ({ apiClient: client }))

import { sharingApi } from "./sharing-api"

const node = (over: Record<string, unknown> = {}) => ({
    publicId: "n1",
    name: "Guía.pdf",
    type: "File",
    parentPublicId: null,
    depth: 0,
    sizeInBytes: 10,
    childrenCount: 0,
    hasChildren: false,
    createdAtUtc: "2026-12-15T00:00:00Z",
    ...over,
})

beforeEach(() => vi.clearAllMocks())

describe("sharingApi", () => {
    it("comparte con un correo sin espacios sobrantes", async () => {
        client.post.mockResolvedValue({ status: "pending" })
        await expect(sharingApi.shareWithEmail("n1", "  ana@correo.com ")).resolves.toEqual({ status: "pending" })
        expect(client.post).toHaveBeenCalledWith("/repository/nodes/n1/shares", { email: "ana@correo.com" })
    })

    it("pide el enlace compartible del nodo", async () => {
        client.post.mockResolvedValue({ url: "https://app/x", token: "t", createdAtUtc: "" })
        expect((await sharingApi.shareLink("n1")).url).toBe("https://app/x")
        expect(client.post).toHaveBeenCalledWith("/repository/nodes/n1/share-link")
    })

    it("compartidos conmigo muestra quién compartió como dueño", async () => {
        client.get.mockResolvedValue({ items: [node({ sharedBy: { publicId: "u1", name: "Marta" } })] })
        const [shared] = await sharingApi.sharedWithMe()
        expect(shared).toMatchObject({ id: "n1", sharedWithMe: true, owner: { id: "u1", name: "Marta" } })
    })

    it("recientes pide el límite y devuelve los nodos", async () => {
        client.get.mockResolvedValue([node({ type: "Folder" })])
        const items = await sharingApi.recent(5)
        expect(client.get).toHaveBeenCalledWith("/repository/recent", { params: { limit: 5 } })
        expect(items[0]).toMatchObject({ id: "n1", type: "folder" })
    })

    it("registra la apertura de un nodo", async () => {
        client.post.mockResolvedValue(undefined)
        await sharingApi.markOpened("n1")
        expect(client.post).toHaveBeenCalledWith("/repository/nodes/n1/opened")
    })

    it("canjea un enlace y devuelve el nodo", async () => {
        client.post.mockResolvedValue(node())
        expect((await sharingApi.acceptLink("tok")).id).toBe("n1")
        expect(client.post).toHaveBeenCalledWith("/repository/share-links/tok/accept")
    })
})
