import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import {
    ClassPeriodCycleConfigResponse,
    ClassPeriodCycleCalendarResponse,
    CycleShiftAction,
    ClassScheduleSlotInputDto,
    ScheduleMode,
} from "@/types/schedule-cycles"
import { sileo } from "sileo"

export interface CreateCycleExceptionPayload {
    date: string // "YYYY-MM-DD"
    reason: string
    action: CycleShiftAction
    newDayNumber?: number | null // obligatorio si action === 2 (SetDay)
}

export interface UpdateCycleConfigPayload {
    scheduleMode: ScheduleMode
    /** Solo en modo rotativo */
    cycleLength?: number
    /** Obligatorios en modo rotativo */
    startDate?: string
    initialDayNumber?: number
    /** Franjas nuevas para enviar en la misma operación si el cambio deja franjas que ya no caben */
    replacementSlots?: ClassScheduleSlotInputDto[]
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

export function useUpdateClassPeriodCycleConfig(classId?: string, periodId?: string, options?: { silent?: boolean }) {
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
        mutationFn: async (payload: UpdateCycleConfigPayload) => {
            if (!effectiveClassId || !periodId) throw new Error("Parámetros de clase o período faltantes.")

            const endpoint = ENDPOINTS.classes.periodCycleConfig(effectiveClassId, periodId)
            return await apiClient.put(endpoint, payload, {
                workspaceId: effectiveWorkspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-period-cycle-config", effectiveClassId, periodId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar", effectiveClassId, periodId] })
            queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
            if (options?.silent) return
            sileo.success({
                title: "Calendario configurado",
                description: "El tipo de horario del periodo se guardó correctamente.",
            })
        },
        onError: (err) => {
            sileo.error({
                title: "Error al configurar el calendario",
                description: err?.message || "No se pudo actualizar la configuración del periodo.",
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
            if (payload.action === 2 && !payload.newDayNumber) {
                throw new Error("Indica qué día del horario debe seguir esa fecha.")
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
            queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
            sileo.success({
                title: "Excepción guardada",
                description: "La excepción de esta clase se registró correctamente.",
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
            queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
            sileo.success({
                title: "Excepción eliminada",
                description: "La fecha volvió a su calendario normal.",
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
