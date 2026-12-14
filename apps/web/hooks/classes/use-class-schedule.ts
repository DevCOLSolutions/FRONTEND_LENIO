import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { ClassScheduleSlotInputDto, ClassScheduleSlotResponse } from "@/types/schedule-cycles"
import { sileo } from "sileo"

function unwrapSlots(res: unknown): ClassScheduleSlotResponse[] {
    if (Array.isArray(res)) return res as ClassScheduleSlotResponse[]
    if (res && typeof res === "object" && "data" in res && Array.isArray((res as { data: unknown }).data)) {
        return (res as { data: ClassScheduleSlotResponse[] }).data
    }
    return []
}

/** Franjas horarias de una clase en un periodo (cada periodo tiene su propio horario). */
export function useClassSchedule(classId?: string, periodId?: string) {
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? urlMatch?.[1]

    return useQuery({
        queryKey: ["class-schedule", effectiveClassId, periodId, effectiveWorkspaceId],
        queryFn: async () => {
            if (!effectiveClassId || !periodId) return []
            const res = await apiClient.get<unknown>(ENDPOINTS.classes.periodScheduleSlots(effectiveClassId, periodId), {
                workspaceId: effectiveWorkspaceId,
            })
            return unwrapSlots(res)
        },
        enabled: Boolean(effectiveClassId && periodId),
    })
}

export function useUpdateClassSchedule(classId?: string, periodId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? urlMatch?.[1]

    return useMutation({
        mutationFn: async (slots: ClassScheduleSlotInputDto[]) => {
            if (!effectiveClassId || !periodId) throw new Error("Parámetros de clase o periodo faltantes.")

            for (const slot of slots) {
                if (slot.startTime >= slot.endTime) {
                    throw new Error(`La hora de inicio (${slot.startTime}) debe ser anterior a la hora de fin (${slot.endTime}).`)
                }
            }

            const byDay = new Map<number, ClassScheduleSlotInputDto[]>()
            for (const slot of slots) byDay.set(slot.dayNumber, [...(byDay.get(slot.dayNumber) ?? []), slot])
            for (const [day, daySlots] of byDay) {
                const sorted = [...daySlots].sort((a, b) => a.startTime.localeCompare(b.startTime))
                for (let i = 0; i < sorted.length - 1; i++) {
                    const current = sorted[i]
                    const next = sorted[i + 1]
                    if (current && next && current.endTime > next.startTime) {
                        throw new Error(`Hay franjas que se cruzan el día ${day}: ${current.startTime}-${current.endTime} con ${next.startTime}-${next.endTime}.`)
                    }
                }
            }

            return await apiClient.put(
                ENDPOINTS.classes.periodScheduleSlots(effectiveClassId, periodId),
                { slots },
                { workspaceId: effectiveWorkspaceId }
            )
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-schedule", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar"] })
            queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
            sileo.success({ title: "Horario guardado", description: "Las franjas del periodo se actualizaron." })
        },
        onError: (err: Error) => {
            sileo.error({ title: "Error al guardar horario", description: err?.message || "No se pudo actualizar el horario." })
        },
    })
}

/** Aplica un horario semanal a otros periodos de la clase (modo "Semanal" y las mismas franjas en cada uno). */
export function useApplyWeeklyScheduleToPeriods(classId?: string) {
    const queryClient = useQueryClient()
    const routeParams = useParams<{ nanoId?: string; claseId?: string }>()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const effectiveClassId = classId || routeParams?.claseId
    const urlMatch = typeof window !== "undefined" ? window.location.pathname.match(/\/w\/([^/]+)/) : null
    const effectiveWorkspaceId =
        routeParams?.nanoId ?? activeWorkspace?.publicId ?? activeWorkspace?.nanoId ?? urlMatch?.[1]

    return useMutation({
        mutationFn: async ({ periods, slots }: { periods: { id: string; name: string }[]; slots: ClassScheduleSlotInputDto[] }) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")
            const failed: string[] = []
            for (const period of periods) {
                try {
                    await apiClient.put(
                        ENDPOINTS.classes.periodCycleConfig(effectiveClassId, period.id),
                        { scheduleMode: "Weekly", replacementSlots: slots },
                        { workspaceId: effectiveWorkspaceId }
                    )
                    await apiClient.put(
                        ENDPOINTS.classes.periodScheduleSlots(effectiveClassId, period.id),
                        { slots },
                        { workspaceId: effectiveWorkspaceId }
                    )
                } catch {
                    failed.push(period.name)
                }
            }
            if (failed.length > 0) throw new Error(`No se pudo aplicar el horario en: ${failed.join(", ")}.`)
        },
        onSettled: () => {
            queryClient.invalidateQueries({ queryKey: ["class-schedule", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["class-period-cycle-config", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar"] })
            queryClient.invalidateQueries({ queryKey: ["class-attendance-week"] })
        },
        onError: (err: Error) => {
            sileo.error({ title: "Horario aplicado solo en parte", description: err.message })
        },
    })
}
