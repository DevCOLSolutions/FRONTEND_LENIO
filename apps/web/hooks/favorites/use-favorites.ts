"use client"

import { useMemo } from "react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { favoriteKey, favoritesApi, type Favorite, type FavoriteType } from "@/lib/favorites/favorites-api"

const KEY = ["favorites"] as const

/** Los favoritos de la persona en este espacio de trabajo, del más reciente al más antiguo. */
export function useFavorites() {
    return useQuery({ queryKey: KEY, queryFn: () => favoritesApi.list(), staleTime: 30_000 })
}

/** Saber si un elemento es favorito y marcarlo o quitarlo, con el cambio visible al instante. */
export function useFavorite(type: FavoriteType, targetPublicId: string, name?: string) {
    const queryClient = useQueryClient()
    const { data = [] } = useFavorites()
    const keys = useMemo(() => new Set(data.map((f) => favoriteKey(f.type, f.targetPublicId))), [data])
    const isFavorite = keys.has(favoriteKey(type, targetPublicId))

    const mutation = useMutation({
        mutationFn: async (next: boolean): Promise<void> => {
            if (next) await favoritesApi.add(type, targetPublicId)
            else await favoritesApi.remove(type, targetPublicId)
        },
        onMutate: async (next) => {
            await queryClient.cancelQueries({ queryKey: KEY })
            const previous = queryClient.getQueryData<Favorite[]>(KEY)
            queryClient.setQueryData<Favorite[]>(KEY, (old = []) => {
                const rest = old.filter((f) => !(f.type === type && f.targetPublicId === targetPublicId))
                if (!next) return rest
                const optimistic: Favorite = {
                    type, targetPublicId, name: name ?? "", subtitle: null, kind: null, color: null, icon: null,
                    mimeType: null, fileExtension: null, createdAtUtc: new Date().toISOString(),
                }
                return [optimistic, ...rest]
            })
            return { previous }
        },
        onError: (_error, _next, context) => {
            queryClient.setQueryData(KEY, context?.previous)
            sileo.error({ title: "No se pudo actualizar tus favoritos", description: "Intenta nuevamente." })
        },
        // Al terminar se pide la lista real: trae el nombre, el ícono y el color que puso el servidor.
        onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }),
    })

    return { isFavorite, toggle: () => mutation.mutate(!isFavorite), isPending: mutation.isPending }
}
