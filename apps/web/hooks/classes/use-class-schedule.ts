import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"
import { ClassScheduleSlotInputDto, ClassScheduleSlotResponse } from "@/types/schedule-cycles"
import { sileo } from "sileo"

export function useClassSchedule(classId?: string) {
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
        queryKey: ["class-schedule", effectiveClassId, effectiveWorkspaceId],
        queryFn: async () => {
            if (!effectiveClassId) return []

            const endpoint = ENDPOINTS.classes.schedule(effectiveClassId)
            const res = await apiClient.get<ClassScheduleSlotResponse[] | { data: ClassScheduleSlotResponse[] }>(endpoint, {
                workspaceId: effectiveWorkspaceId,
            })

            if (Array.isArray(res)) return res
            if (res && typeof res === "object" && "data" in res && Array.isArray((res as any).data)) {
                return (res as any).data as ClassScheduleSlotResponse[]
            }
            return []
        },
        enabled: Boolean(effectiveClassId),
    })
}

export function useUpdateClassSchedule(classId?: string) {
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
        mutationFn: async (slots: ClassScheduleSlotInputDto[]) => {
            if (!effectiveClassId) throw new Error("ID de clase no disponible.")

            // Frontend validation: dayNumber 1..7 (Lunes a Domingo), startTime < endTime, no overlaps on same day
            for (const slot of slots) {
                if (slot.dayNumber < 1 || slot.dayNumber > 7) {
                    throw new Error(`El día ${slot.dayNumber} no es válido. Debe ser entre Día 1 (Lunes) y Día 7 (Domingo).`)
                }
                if (slot.startTime >= slot.endTime) {
                    throw new Error(`La hora de inicio (${slot.startTime}) debe ser anterior a la hora de fin (${slot.endTime}).`)
                }
            }

            // Check overlaps
            const slotsByDay: Record<number, ClassScheduleSlotInputDto[]> = {
                1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: []
            }
            for (const slot of slots) {
                const targetDayList = slotsByDay[slot.dayNumber]
                if (targetDayList) {
                    targetDayList.push(slot)
                }
            }

            for (const [day, daySlots] of Object.entries(slotsByDay)) {
                daySlots.sort((a, b) => a.startTime.localeCompare(b.startTime))
                for (let i = 0; i < daySlots.length - 1; i++) {
                    const current = daySlots[i]
                    const next = daySlots[i + 1]
                    if (current && next && current.endTime > next.startTime) {
                        throw new Error(`Existe solapamiento en el Día ${day}: (${current.startTime}-${current.endTime}) con (${next.startTime}-${next.endTime}).`)
                    }
                }
            }

            const endpoint = ENDPOINTS.classes.schedule(effectiveClassId)
            return await apiClient.put(endpoint, { slots }, {
                workspaceId: effectiveWorkspaceId,
            })
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["class-schedule", effectiveClassId] })
            queryClient.invalidateQueries({ queryKey: ["class-cycle-calendar"] })
            sileo.success({
                title: "Horario guardado",
                description: "Las franjas horarias semanales se actualizaron con éxito.",
            })
        },
        onError: (err: any) => {
            sileo.error({
                title: "Error al guardar horario",
                description: err?.message || "No se pudo actualizar el horario semanal.",
            })
        },
    })
}
