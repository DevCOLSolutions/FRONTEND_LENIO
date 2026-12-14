"use client"

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { ApiError } from "@/lib/api"
import { galleryApi } from "@/lib/builderTemplate/gallery-api"
import type { GalleryImage } from "@/types/builderTemplate/image-gallery"

export const GALLERY_KEY = ["gallery", "images"] as const

/** Las imágenes de la galería del espacio y las acciones para subir y borrar. Se actualiza sola en todos los lugares donde se use. */
export function useImageGallery() {
    const queryClient = useQueryClient()
    const query = useQuery({
        queryKey: GALLERY_KEY,
        queryFn: () => galleryApi.list(),
        // Las miniaturas son URLs firmadas de una hora: se renuevan antes de que caduquen.
        staleTime: 30 * 60 * 1000,
    })

    const uploadOne = useMutation({
        mutationFn: (file: File) => galleryApi.upload(file),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: GALLERY_KEY }),
    })

    const removeOne = useMutation({
        mutationFn: (id: string) => galleryApi.remove(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: GALLERY_KEY }),
        onError: () => sileo.error({ title: "No se pudo eliminar la imagen", description: "Intenta nuevamente." }),
    })

    /** Sube una o varias imágenes; devuelve las que se guardaron. */
    const upload = async (files: FileList | File[]): Promise<GalleryImage[]> => {
        const saved: GalleryImage[] = []
        for (const file of Array.from(files)) {
            try {
                saved.push(await uploadOne.mutateAsync(file))
            } catch (err) {
                sileo.error({
                    title: "No se pudo subir la imagen",
                    description: err instanceof ApiError && err.message ? err.message : `"${file.name}" no se pudo subir. Intenta nuevamente.`,
                })
            }
        }
        return saved
    }

    return {
        images: query.data ?? [],
        isLoading: query.isLoading,
        isUploading: uploadOne.isPending,
        upload,
        remove: (id: string) => removeOne.mutate(id),
    }
}
