import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { sileo } from "sileo"
import type {
    ImportNonSchoolDaysResult,
    NonSchoolDaySuggestion,
    WorkspaceNonSchoolDay,
} from "@/types/schedule-cycles"

function useWorkspaceId() {
    const routeParams = useParams<{ nanoId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    return routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId
}

const KEY = "workspace-non-school-days"

/** Días sin clase del colegio en un año escolar. */
export function useNonSchoolDays(academicYearId?: string) {
    const workspaceId = useWorkspaceId()
    return useQuery({
        queryKey: [KEY, workspaceId, academicYearId],
        queryFn: async () =>
            apiClient.get<WorkspaceNonSchoolDay[]>(ENDPOINTS.workspaces.nonSchoolDays(workspaceId as string), {
                workspaceId,
                params: { academicYearId },
            }),
        enabled: Boolean(workspaceId && academicYearId),
    })
}

export interface CreateNonSchoolDayInput {
    reason: string
    /** Una sola fecha, o un rango inclusivo con startDate y endDate */
    date?: string
    startDate?: string
    endDate?: string
    academicYearPublicId?: string
}

function useInvalidateAndToast() {
    const queryClient = useQueryClient()
    return (title: string, description: string) => {
        queryClient.invalidateQueries({ queryKey: [KEY] })
        queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar"] })
        queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
        sileo.success({ title, description })
    }
}

function onError(title: string) {
    return (err: Error) => sileo.error({ title, description: err?.message || "Intenta de nuevo." })
}

export function useCreateNonSchoolDays() {
    const workspaceId = useWorkspaceId()
    const done = useInvalidateAndToast()
    return useMutation({
        mutationFn: async (input: CreateNonSchoolDayInput) =>
            apiClient.post<WorkspaceNonSchoolDay[]>(ENDPOINTS.workspaces.nonSchoolDays(workspaceId as string), input, {
                workspaceId,
            }),
        onSuccess: (created) =>
            done("Días sin clase guardados", `Se agregó ${created.length} ${created.length === 1 ? "día" : "días"}.`),
        onError: onError("No se pudieron guardar los días"),
    })
}

export function useUpdateNonSchoolDay() {
    const workspaceId = useWorkspaceId()
    const done = useInvalidateAndToast()
    return useMutation({
        mutationFn: async (input: { id: string; date: string; reason: string; academicYearPublicId?: string | null }) =>
            apiClient.put<WorkspaceNonSchoolDay>(
                `${ENDPOINTS.workspaces.nonSchoolDays(workspaceId as string)}/${input.id}`,
                { date: input.date, reason: input.reason, academicYearPublicId: input.academicYearPublicId },
                { workspaceId }
            ),
        onSuccess: () => done("Día actualizado", "El cambio se aplica a todas las clases."),
        onError: onError("No se pudo actualizar el día"),
    })
}

export function useDeleteNonSchoolDay() {
    const workspaceId = useWorkspaceId()
    const done = useInvalidateAndToast()
    return useMutation({
        mutationFn: async (id: string) =>
            apiClient.delete(`${ENDPOINTS.workspaces.nonSchoolDays(workspaceId as string)}/${id}`, undefined, {
                workspaceId,
            }),
        onSuccess: () => done("Día eliminado", "Las clases de esa fecha vuelven a su calendario normal."),
        onError: onError("No se pudo eliminar el día"),
    })
}

/** Festivos nacionales del país del colegio para el año escolar; no guarda nada. */
export function useHolidaySuggestions(academicYearId: string | undefined, enabled: boolean) {
    const workspaceId = useWorkspaceId()
    return useQuery({
        queryKey: [KEY, "suggestions", workspaceId, academicYearId],
        queryFn: async () =>
            apiClient.get<NonSchoolDaySuggestion[]>(`${ENDPOINTS.workspaces.nonSchoolDays(workspaceId as string)}/suggestions`, {
                workspaceId,
                params: { academicYearId },
            }),
        enabled: enabled && Boolean(workspaceId && academicYearId),
        retry: false,
    })
}

export function useImportHolidays() {
    const workspaceId = useWorkspaceId()
    const done = useInvalidateAndToast()
    return useMutation({
        mutationFn: async (input: { academicYearId: string; days: { date: string; reason: string }[] }) =>
            apiClient.post<ImportNonSchoolDaysResult>(
                `${ENDPOINTS.workspaces.nonSchoolDays(workspaceId as string)}/import`,
                input,
                { workspaceId }
            ),
        onSuccess: (res) =>
            done(
                "Festivos cargados",
                res.skipped > 0
                    ? `Se agregaron ${res.created} y se omitieron ${res.skipped} que ya estaban cargados.`
                    : `Se agregaron ${res.created} días sin clase.`
            ),
        onError: onError("No se pudieron cargar los festivos"),
    })
}
