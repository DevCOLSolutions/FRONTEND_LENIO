import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sileo } from "sileo"
import { eventCategoriesApi } from "@/lib/agenda/event-categories"
import type { EventCategoryPayload } from "@/types/agenda"

const KEY = ["agenda-categories"]

function messageOf(err: unknown, fallback: string) {
  const e = err as { message?: string }
  return e?.message || fallback
}

/** Categorías de la agenda del espacio activo (la base inicial más las que creó la persona). */
export function useEventCategories() {
  return useQuery({
    queryKey: KEY,
    queryFn: () => eventCategoriesApi.list(),
    staleTime: 1000 * 60 * 5,
  })
}

export function useCreateEventCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (payload: EventCategoryPayload) => eventCategoriesApi.create(payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
    onError: (err) => sileo.error({ title: "No se pudo crear la categoría", description: messageOf(err, "Inténtalo de nuevo.") }),
  })
}

export function useUpdateEventCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: EventCategoryPayload }) => eventCategoriesApi.update(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY })
      qc.invalidateQueries({ queryKey: ["agenda-events"] })
    },
    onError: (err) => sileo.error({ title: "No se pudo guardar la categoría", description: messageOf(err, "Inténtalo de nuevo.") }),
  })
}

export function useDeleteEventCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => eventCategoriesApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: KEY })
      qc.invalidateQueries({ queryKey: ["agenda-events"] })
    },
    onError: (err) => sileo.error({ title: "No se pudo eliminar la categoría", description: messageOf(err, "Inténtalo de nuevo.") }),
  })
}
