import { beforeEach, describe, expect, it, vi } from "vitest"

const client = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), put: vi.fn(), delete: vi.fn(), upload: vi.fn() }))
vi.mock("@/lib/api", () => ({ apiClient: client }))

import { galleryApi, toGalleryImage, type GalleryImageDto } from "./gallery-api"

const dto = (over: Partial<GalleryImageDto> = {}): GalleryImageDto => ({
    publicId: "k9m2p4q8r1s3",
    name: "Escudo Colegio.png",
    sizeInBytes: 48210,
    createdAtUtc: "2026-12-14T23:38:00Z",
    mimeType: "image/png",
    fileExtension: ".png",
    imageWidth: 800,
    imageHeight: 600,
    previewUrl: "https://files.example/escudo.png?sig=1",
    previewUrlExpiresAtUtc: "2026-12-15T00:38:00Z",
    ...over,
})

describe("toGalleryImage", () => {
    it("usa el publicId como id y quita la extensión del nombre", () => {
        expect(toGalleryImage(dto())).toEqual({
            id: "k9m2p4q8r1s3",
            nombre: "Escudo Colegio",
            src: "https://files.example/escudo.png?sig=1",
            width: 800,
            height: 600,
            creadoEn: "2026-12-14T23:38:00Z",
        })
    })

    it("sin dimensiones usa 0 y sin nombre usa un nombre genérico", () => {
        const image = toGalleryImage(dto({ imageWidth: null, imageHeight: null, name: ".png" }))
        expect(image).toMatchObject({ width: 0, height: 0, nombre: "Imagen" })
    })
})

describe("galleryApi", () => {
    beforeEach(() => vi.clearAllMocks())

    it("lista las imágenes de la galería", async () => {
        client.get.mockResolvedValue({ items: [dto(), dto({ publicId: "b" })], page: 1, pageSize: 100, totalCount: 2 })
        const images = await galleryApi.list()
        expect(client.get).toHaveBeenCalledWith("/repository/gallery/images", { params: { page: 1, pageSize: 100 } })
        expect(images.map((i) => i.id)).toEqual(["k9m2p4q8r1s3", "b"])
    })

    it("sube el archivo como multipart a la galería, sin carpeta destino", async () => {
        client.upload.mockResolvedValue(dto())
        const file = new File(["x"], "escudo.png", { type: "image/png" })
        await galleryApi.upload(file)
        const [url, form] = client.upload.mock.calls[0]!
        expect(url).toBe("/repository/gallery/images")
        expect((form as FormData).get("file")).toBe(file)
        expect((form as FormData).has("parentId")).toBe(false)
    })

    it("eliminar usa la papelera del repositorio", async () => {
        await galleryApi.remove("abc")
        expect(client.delete).toHaveBeenCalledWith("/repository/nodes/abc")
    })

    it("pide la URL vigente de una imagen por su id", async () => {
        client.get.mockResolvedValue({ downloadUrl: "https://files.example/x?sig=2", expiresAtUtc: "2026-12-15T01:00:00Z" })
        expect(await galleryApi.fileUrl("abc")).toEqual({ url: "https://files.example/x?sig=2", expiresAt: "2026-12-15T01:00:00Z" })
        expect(client.get).toHaveBeenCalledWith("/repository/files/abc/preview")
    })
})
