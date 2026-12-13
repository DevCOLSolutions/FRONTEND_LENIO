import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import {
    ClassPeriodCycleConfigResponse,
    ClassPeriodCycleCalendarResponse,
    CycleShiftAction,
} from "@/types/schedule-cycles"
import { sileo } from "sileo"

export interface CreateCycleExceptionPayload {
    date: string // "YYYY-MM-DD"
    reason: string
    action: CycleShiftAction // 1: SkipAndShift, 2: SetDay
    newDayNumber?: number | null // 1..5 obligatorio si action == 2
}

export function useClassPeriodCycleConfig(classId?: string, periodId?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId

    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlMatch?.[1]

    return useQuery({
        queryKey: ["class-period-cycle-config", effectiveClassId, periodId, effectiveWorkspaceId],
        queryFn: async () => {
            if (!effectiveClassId || !periodId) return null

            const endpoint = ENDPOINTS.classes.periodCycleConfig(effectiveClassId, periodId)
            const res = await apiClient.get<ClassPeriodCycleConfigResponse | { data: ClassPeriodCycleConfigResponse }>(endpoint, {
                workspaceId: effectiveWorkspaceId,
            })

            if (res && typeof res === "object" && "data" in res) {
                return (res as { data: ClassPeriodCycleConfigResponse }).data as ClassPeriodCycleConfigResponse
            }
            return res as ClassPeriodCycleConfigResponse
        },
        enabled: Boolean(effectiveClassId && periodId),
    })
}

export function useUpdateClassPeriodCycleConfig(classId?: string, periodId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId

    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlMatch?.[1]

    return useMutation({
        mutationFn: async (payload: { startDate: string; initialDayNumber: number }) => {
            if (!effectiveClassId || !periodId) throw new Error("Parámetros de clase o período faltantes.")
            if (payload.initialDayNumber < 1 || payload.initialDayNumber > 5) {
                throw new Error("El día inicial debe estar entre 1 y 5.")
            }

            const endpoint = ENDPOINTS.classes.periodCycleConfig(effectiveClassId, periodId)
            return await apiClient.put(endpoint, payload, {
                workspaceId: effectiveWorkspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-period-cycle-config", effectiveClassId, periodId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar", effectiveClassId, periodId] })
            sileo.success({
                title: "Ciclo configurado",
                description: "La configuración inicial del ciclo rotativo ha sido guardada.",
            })
        },
        onError: (err) => {
            sileo.error({
                title: "Error al configurar ciclo",
                description: err?.message || "No se pudo actualizar la configuración del ciclo.",
            })
        },
    })
}

export function useCreateOrUpdateCycleException(classId?: string, periodId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId

    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlMatch?.[1]

    return useMutation({
        mutationFn: async (payload: CreateCycleExceptionPayload) => {
            if (!effectiveClassId || !periodId) throw new Error("Parámetros de clase o período faltantes.")
            if (payload.action === 2 && (!payload.newDayNumber || payload.newDayNumber < 1 || payload.newDayNumber > 5)) {
                throw new Error("Si la acción es forzar día lectivo, debe especificar un día entre 1 y 5.")
            }

            const endpoint = ENDPOINTS.classes.periodCycleExceptions(effectiveClassId, periodId)
            const body = {
                date: payload.date,
                reason: payload.reason,
                action: payload.action,
                newDayNumber: payload.action === 2 ? payload.newDayNumber : null,
            }

            return await apiClient.post(endpoint, body, {
                workspaceId: effectiveWorkspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-period-cycle-config", effectiveClassId, periodId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar", effectiveClassId, periodId] })
            sileo.success({
                title: "Excepción guardada",
                description: "La excepción o festivo del ciclo se ha registrado correctamente.",
            })
        },
        onError: (err) => {
            sileo.error({
                title: "Error al registrar excepción",
                description: err?.message || "No se pudo guardar la excepción del ciclo.",
            })
        },
    })
}

export function useDeleteCycleException(classId?: string, periodId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId

    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlMatch?.[1]

    return useMutation({
        mutationFn: async (date: string) => {
            if (!effectiveClassId || !periodId) throw new Error("Parámetros de clase o período faltantes.")

            const endpoint = ENDPOINTS.classes.periodCycleException(effectiveClassId, periodId, date)
            return await apiClient.delete(endpoint, undefined, {
                workspaceId: effectiveWorkspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-period-cycle-config", effectiveClassId, periodId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar", effectiveClassId, periodId] })
            sileo.success({
                title: "Excepción eliminada",
                description: "La fecha ha vuelto a su ciclo normal.",
            })
        },
        onError: (err) => {
            sileo.error({
                title: "Error al eliminar excepción",
                description: err?.message || "No se pudo eliminar la excepción del ciclo.",
            })
        },
    })
}

export function useClassPeriodCycleCalendar(classId?: string, periodId?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId

    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ??
        activeWorkspace?.publicId ??
        activeWorkspace?.nanoId ??
        urlMatch?.[1]

    return useQuery({
        queryKey: ["class-cycle-calendar", effectiveClassId, periodId, effectiveWorkspaceId],
        queryFn: async () => {
            if (!effectiveClassId || !periodId) return null

            const endpoint = ENDPOINTS.classes.periodCycleCalendar(effectiveClassId, periodId)
            const res = await apiClient.get<ClassPeriodCycleCalendarResponse | { data: ClassPeriodCycleCalendarResponse }>(endpoint, {
                workspaceId: effectiveWorkspaceId,
            })

            if (res && typeof res === "object" && "data" in res) {
                return (res as { data: ClassPeriodCycleCalendarResponse }).data as ClassPeriodCycleCalendarResponse
            }
            return res as ClassPeriodCycleCalendarResponse
        },
        enabled: Boolean(effectiveClassId && periodId),
    })
}
