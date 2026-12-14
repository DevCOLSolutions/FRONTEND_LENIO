import { apiClient } from "@/lib/api"
import type { GalleryImage } from "@/types/builderTemplate/image-gallery"

/**
 * Galería de imágenes de Lenio Lab: una carpeta fija del repositorio del espacio de trabajo
 * que guarda todas las imágenes subidas desde el constructor.
 */

export interface GalleryImageDto {
    publicId: string
    name: string
    sizeInBytes: number
    createdAtUtc: string
    mimeType: string | null
    fileExtension: string | null
    imageWidth: number | null
    imageHeight: number | null
    /** URL firmada para pintar la miniatura; caduca (ver `previewUrlExpiresAtUtc`). */
    previewUrl: string
    previewUrlExpiresAtUtc: string
}

interface PagedDto<T> {
    items: T[]
    page: number
    pageSize: number
    totalCount: number
}

export interface GalleryFolderDto {
    publicId: string
    name: string
}

interface FileUrlDto {
    downloadUrl: string
    expiresAtUtc: string
}

export function toGalleryImage(dto: GalleryImageDto): GalleryImage {
    return {
        id: dto.publicId,
        nombre: dto.name.replace(/\.[^.]+$/, "") || "Imagen",
        src: dto.previewUrl,
        width: dto.imageWidth ?? 0,
        height: dto.imageHeight ?? 0,
        creadoEn: dto.createdAtUtc,
    }
}

export const galleryApi = {
    /** La carpeta Galería del espacio (el servidor la crea si faltara). */
    folder(): Promise<GalleryFolderDto> {
        return apiClient.get<GalleryFolderDto>("/repository/gallery")
    },

    async list(pageSize = 100): Promise<GalleryImage[]> {
        const result = await apiClient.get<PagedDto<GalleryImageDto>>("/repository/gallery/images", { params: { page: 1, pageSize } })
        return result.items.map(toGalleryImage)
    },

    async upload(file: File): Promise<GalleryImage> {
        const form = new FormData()
        form.append("file", file)
        return toGalleryImage(await apiClient.upload<GalleryImageDto>("/repository/gallery/images", form))
    },

    /** Manda la imagen a la papelera del repositorio. */
    async remove(imageId: string): Promise<void> {
        await apiClient.delete(`/repository/nodes/${imageId}`)
    },

    /** URL firmada y vigente de una imagen, para dibujarla en un documento. */
    async fileUrl(imageId: string): Promise<{ url: string; expiresAt: string }> {
        const result = await apiClient.get<FileUrlDto>(`/repository/files/${imageId}/preview`)
        return { url: result.downloadUrl, expiresAt: result.expiresAtUtc }
    },
}
