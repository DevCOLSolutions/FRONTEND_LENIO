import { useMemo } from "react"
import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query"
import { libraryApi, type CreateLibrarySectionInput } from "@/lib/builderTemplate/library-api"
import type { ComponentLibraryItem } from "@/types/builderTemplate/component-library"

const LIST_KEY = ["library-sections", "list"] as const

/** Las secciones guardadas visibles para la persona, ya con su contenido (para previsualizar e insertar). */
export function useLibrarySections(enabled = true) {
    const list = useQuery({ queryKey: LIST_KEY, queryFn: () => libraryApi.list(), enabled })
    const details = useQueries({
        queries: (list.data ?? []).map((s) => ({
            queryKey: ["library-sections", "detail", s.id, s.modificadoEn],
            queryFn: () => libraryApi.get(s.id),
            staleTime: 10 * 60 * 1000,
        })),
    })

    const items = useMemo(
        () => details.map((d) => d.data).filter((d): d is ComponentLibraryItem => Boolean(d)),
        // eslint-disable-next-line react-hooks/exhaustive-deps -- `details` cambia de referencia en cada render; sus datos, no
        [details.map((d) => d.data?.id).join("|")]
    )

    return { items, isLoading: list.isLoading || details.some((d) => d.isLoading) }
}

export function useCreateLibrarySection() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (input: CreateLibrarySectionInput) => libraryApi.create(input),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library-sections"] }),
    })
}

export function useDeleteLibrarySection() {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (sectionId: string) => libraryApi.remove(sectionId),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["library-sections"] }),
    })
}
