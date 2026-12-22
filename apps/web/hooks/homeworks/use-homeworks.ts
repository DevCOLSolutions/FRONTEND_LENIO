import { useMutation, useQuery, useQueryClient, type QueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { mapAssignmentToTarea, toCopyPayload } from "@/lib/homeworks"
import type { AssignmentDto, CreateAssignmentPayload, Tarea } from "@/types/homeworks"

// El prefijo ["tareas", claseId] cubre tanto la lista normal como la papelera
const listKey = (claseId: string) => ["tareas", claseId] as const

/** Una tarea ligada a la planilla cambia también las valoraciones, así que se refrescan ambas. */
function refresh(queryClient: QueryClient, claseId: string) {
    queryClient.invalidateQueries({ queryKey: listKey(claseId) })
    queryClient.invalidateQueries({ queryKey: ["class-gradebook-grid", claseId] })
}

/** Con `deleted` trae solo las tareas de la papelera; sin él, nunca incluye las eliminadas. */
export function useTareas(claseId: string, { deleted = false }: { deleted?: boolean } = {}) {
    return useQuery({
        queryKey: [...listKey(claseId), deleted ? "trash" : "active"],
        queryFn: async (): Promise<Tarea[]> => {
            const list = await apiClient.get<AssignmentDto[]>(ENDPOINTS.classes.assignments(claseId), deleted ? { params: { deleted: true } } : undefined)
            return (Array.isArray(list) ? list : []).map((dto) => mapAssignmentToTarea(dto, claseId))
        },
        enabled: !!claseId,
        // Las programadas se publican solas en el servidor: mientras haya alguna se vuelve a consultar
        // hasta que llegue su hora, para que el estado cambie sin recargar la página.
        refetchInterval: (query) => {
            const due = (query.state.data ?? [])
                .filter((t) => t.estado === "scheduled" && t.scheduledAt)
                .map((t) => new Date(t.scheduledAt as string).getTime())
            if (due.length === 0) return false
            const untilNext = Math.min(...due) - Date.now()
            return Math.min(60_000, Math.max(5_000, untilNext + 2_000))
        },
    })
}

/**
 * Crea la tarea y, si hay archivos, los sube como adjuntos. Los adjuntos que fallen no deshacen la tarea.
 * Con `copyTo` la crea también en esas clases; una copia que falle no detiene las demás.
 */
export function useCreateTarea(claseId: string) {
    const queryClient = useQueryClient()

    const createIn = async (classId: string, payload: CreateAssignmentPayload, files: File[]) => {
        const created = await apiClient.post<AssignmentDto>(ENDPOINTS.classes.assignments(classId), payload)
        // Motivo que dio el servidor si los archivos no subieron
        let attachmentsError: string | null = null
        if (files.length > 0) {
            const form = new FormData()
            files.forEach((f) => form.append("files", f))
            try {
                await apiClient.upload(`${ENDPOINTS.classes.assignments(classId)}/${created.id}/attachments`, form)
            } catch (err) {
                attachmentsError = getApiErrorMessage(err, "El servidor no los recibió.")
            }
        }
        return { created, attachmentsError }
    }

    return useMutation({
        mutationFn: async ({ payload, files, copyTo = [] }: { payload: CreateAssignmentPayload; files: File[]; copyTo?: string[] }) => {
            const own = await createIn(claseId, payload, files)
            const { created } = own
            let attachmentsError = own.attachmentsError
            const failedCopies: string[] = []
            // Una por una: cada copia vuelve a subir los archivos
            for (const classId of copyTo) {
                try {
                    const copy = await createIn(classId, toCopyPayload(payload), files)
                    attachmentsError ??= copy.attachmentsError
                } catch {
                    failedCopies.push(classId)
                }
            }
            return { tarea: mapAssignmentToTarea(created, claseId), attachmentsError, failedCopies }
        },
        onSuccess: (_, { copyTo = [] }) => [claseId, ...copyTo].forEach((id) => refresh(queryClient, id)),
    })
}

export type TareaAction = "publish" | "unschedule" | "close" | "reopen" | "archive"

/** Cambios de estado de una tarea: publicar, cancelar la programación, cerrar entregas, reabrir o archivar. */
export function useTareaAction(claseId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, action }: { id: string; action: TareaAction }) =>
            apiClient.post<AssignmentDto>(`${ENDPOINTS.classes.assignments(claseId)}/${id}/${action}`),
        onSuccess: () => refresh(queryClient, claseId),
    })
}

/** Programa (o cambia la fecha de) la publicación de una tarea en borrador o ya programada; la fecha debe ser futura. */
export function useScheduleTarea(claseId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: ({ id, scheduledAtUtc }: { id: string; scheduledAtUtc: string }) =>
            apiClient.post<AssignmentDto>(`${ENDPOINTS.classes.assignments(claseId)}/${id}/schedule`, { scheduledAtUtc }),
        onSuccess: () => refresh(queryClient, claseId),
    })
}

/** Eliminar = mover a la papelera (recuperable); aplica a una tarea en cualquier estado. */
export function useDeleteTarea(claseId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => apiClient.delete(`${ENDPOINTS.classes.assignments(claseId)}/${id}`),
        onSuccess: () => refresh(queryClient, claseId),
    })
}

/** Saca una tarea de la papelera y la devuelve al estado que tenía. */
export function useRestoreTarea(claseId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => apiClient.post<AssignmentDto>(`${ENDPOINTS.classes.assignments(claseId)}/${id}/restore`),
        onSuccess: () => refresh(queryClient, claseId),
    })
}

/** Eliminación definitiva e irreversible: solo desde la papelera, o un borrador sin entregas. */
export function usePurgeTarea(claseId: string) {
    const queryClient = useQueryClient()
    return useMutation({
        mutationFn: (id: string) => apiClient.delete(`${ENDPOINTS.classes.assignments(claseId)}/${id}/permanent`),
        onSuccess: () => refresh(queryClient, claseId),
    })
}
