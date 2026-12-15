import { beforeEach, describe, expect, it, vi } from "vitest"

const { get, put, del } = vi.hoisted(() => ({ get: vi.fn(), put: vi.fn(), del: vi.fn() }))
vi.mock("@/lib/api", () => ({ apiClient: { get, put, delete: del } }))

import { favoriteKey, favoritesApi, isFolderFavorite, type Favorite } from "./favorites-api"

const fav = (over: Partial<Favorite> = {}): Favorite => ({
    type: "class", targetPublicId: "c1", name: "Ciencias", subtitle: null, kind: null,
    color: null, icon: null, mimeType: null, fileExtension: null, createdAtUtc: "2026-12-14T00:00:00Z", ...over,
})

describe("favoritesApi", () => {
    beforeEach(() => vi.clearAllMocks())

    it("lista los favoritos, vengan como arreglo o paginados", async () => {
        get.mockResolvedValueOnce([fav()])
        expect(await favoritesApi.list()).toHaveLength(1)
        get.mockResolvedValueOnce({ items: [fav(), fav({ targetPublicId: "c2" })] })
        expect(await favoritesApi.list()).toHaveLength(2)
        get.mockResolvedValueOnce(null)
        expect(await favoritesApi.list()).toEqual([])
    })

    it("agrega con PUT y quita con DELETE por tipo e id", async () => {
        put.mockResolvedValueOnce(fav())
        await favoritesApi.add("class", "c1")
        expect(put).toHaveBeenCalledWith("/favorites", { type: "class", targetPublicId: "c1" })
        await favoritesApi.remove("document-template", "d1")
        expect(del).toHaveBeenCalledWith("/favorites/document-template/d1")
    })

    it("la clave distingue el tipo y reconoce carpetas", () => {
        expect(favoriteKey("class", "x")).not.toBe(favoriteKey("repository-node", "x"))
        expect(isFolderFavorite(fav({ type: "repository-node", kind: "folder" }))).toBe(true)
        expect(isFolderFavorite(fav({ type: "repository-node", kind: "file" }))).toBe(false)
    })
})
