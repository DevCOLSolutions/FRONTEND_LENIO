import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import {
  CalendarEventItem,
  CreateCalendarEventPayload,
  UpdateCalendarEventPayload,
  EventAttendanceStatus,
} from "@/types/agenda"
import { ApiResponse } from "@/types/repository"
import { sileo } from "sileo"

export interface UseCalendarEventsParams {
  fromUtc: string
  toUtc: string
  type?: number
  teamId?: string | null
  isUnified?: boolean
  workspaceIds?: string[]
}

/**
 * 1. Consulta de Eventos (Workspace Activo o Unificada)
 */
export function useCalendarEvents(params: UseCalendarEventsParams) {
  const { fromUtc, toUtc, type, teamId, isUnified, workspaceIds } = params

  return useQuery({
    queryKey: [
      "agenda-events",
      {
        fromUtc,
        toUtc,
        type: type || undefined,
        teamId: teamId || undefined,
        isUnified: isUnified ?? false,
        workspaceIds: workspaceIds?.join(",") || undefined,
      },
    ],
    queryFn: async () => {
      const endpoint = isUnified ? "/agenda/unified" : "/agenda"
      const queryParams: Record<string, any> = {
        fromUtc,
        toUtc,
      }

      if (type !== undefined && type !== 0) queryParams.type = type
      if (teamId) queryParams.teamId = teamId
      if (isUnified && workspaceIds && workspaceIds.length > 0) {
        queryParams.workspaceIds = workspaceIds
      }

      const res = await apiClient.get<CalendarEventItem[] | ApiResponse<CalendarEventItem[]>>(
        endpoint,
        { params: queryParams }
      )
      const list: CalendarEventItem[] = Array.isArray(res) ? res : (res as any)?.data || []
      return list
    },
    staleTime: 1000 * 60 * 2, // 2 min
  })
}

/**
 * 2. Obtener detalle de un evento individual
 */
export function useCalendarEventDetail(eventId?: string | null) {
  return useQuery({
    queryKey: ["agenda-event-detail", eventId],
    queryFn: async () => {
      if (!eventId) return null
      const res = await apiClient.get<CalendarEventItem | ApiResponse<CalendarEventItem>>(
        `/agenda/events/${eventId}`
      )
      const data: CalendarEventItem = res && "data" in res && (res as any).data ? (res as any).data : res
      return data
    },
    enabled: !!eventId,
  })
}

/**
 * 3. Crear nuevo evento de calendario
 */
export function useCreateCalendarEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: CreateCalendarEventPayload) => {
      const res = await apiClient.post<CalendarEventItem | ApiResponse<CalendarEventItem>>(
        "/agenda/events",
        payload
      )
      const data: CalendarEventItem = res && "data" in res && (res as any).data ? (res as any).data : res
      return data
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["agenda-events"] })
      sileo.success({
        title: "Evento creado",
        description: data?.title
          ? `"${data.title}" ha sido programado en tu calendario.`
          : "El evento se ha creado exitosamente.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al crear evento",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo programar el evento en este momento.",
      })
    },
  })
}

/**
 * 4. Actualizar evento existente
 */
export function useUpdateCalendarEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      eventId,
      payload,
    }: {
      eventId: string
      payload: UpdateCalendarEventPayload
    }) => {
      const res = await apiClient.put<CalendarEventItem | ApiResponse<CalendarEventItem>>(
        `/agenda/events/${eventId}`,
        payload
      )
      const data: CalendarEventItem = res && "data" in res && (res as any).data ? (res as any).data : res
      return data
    },
    onSuccess: (data, { eventId }) => {
      queryClient.invalidateQueries({ queryKey: ["agenda-events"] })
      queryClient.invalidateQueries({ queryKey: ["agenda-event-detail", eventId] })
      sileo.success({
        title: "Evento actualizado",
        description: data?.title
          ? `Los cambios en "${data.title}" han sido guardados.`
          : "El evento se ha actualizado exitosamente.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al actualizar",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "No se pudieron guardar los cambios del evento.",
      })
    },
  })
}

/**
 * 5. Eliminar evento de calendario
 */
export function useDeleteCalendarEvent() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (eventId: string) => {
      await apiClient.delete(`/agenda/events/${eventId}`)
      return eventId
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["agenda-events"] })
      sileo.success({
        title: "Evento eliminado",
        description: "El evento ha sido removido del calendario.",
      })
    },
    onError: (err: any) => {
      sileo.error({
        title: "Error al eliminar evento",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo eliminar el evento del calendario.",
      })
    },
  })
}

/**
 * 6. Responder a Invitación / Asistencia (RSVP con Optimistic Update)
 */
export function useRespondEventRsvp() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      eventId,
      status,
    }: {
      eventId: string
      status: EventAttendanceStatus
    }) => {
      await apiClient.post(`/agenda/events/${eventId}/respond`, { status })
      return { eventId, status }
    },
    onMutate: async ({ eventId, status }) => {
      // Cancelar queries activas para evitar sobrescribir el estado optimista
      await queryClient.cancelQueries({ queryKey: ["agenda-events"] })
      await queryClient.cancelQueries({ queryKey: ["agenda-event-detail", eventId] })

      const statusMap: Record<number, string> = {
        [EventAttendanceStatus.Accepted]: "Accepted",
        [EventAttendanceStatus.Declined]: "Declined",
        [EventAttendanceStatus.Tentative]: "Tentative",
        [EventAttendanceStatus.Pending]: "Pending",
      }
      const newStatusString = statusMap[status] || "Accepted"

      // Actualizar detalle optimista
      queryClient.setQueryData<CalendarEventItem>(
        ["agenda-event-detail", eventId],
        (old) => {
          if (!old) return old
          return {
            ...old,
            myAttendanceStatus: newStatusString,
          }
        }
      )

      // Actualizar lista optimista
      queryClient.setQueriesData<CalendarEventItem[]>(
        { queryKey: ["agenda-events"] },
        (old) => {
          if (!old) return old
          return old.map((evt) =>
            evt.id === eventId ? { ...evt, myAttendanceStatus: newStatusString } : evt
          )
        }
      )
    },
    onSuccess: ({ status }) => {
      queryClient.invalidateQueries({ queryKey: ["agenda-events"] })
      const labelMap: Record<number, string> = {
        [EventAttendanceStatus.Accepted]: "Confirmaste tu asistencia",
        [EventAttendanceStatus.Declined]: "Marcaste que no asistirás",
        [EventAttendanceStatus.Tentative]: "Marcaste como tentativa tu asistencia",
      }
      sileo.success({
        title: "Respuesta enviada",
        description: labelMap[status] || "Tu estado de asistencia ha sido actualizado.",
      })
    },
    onError: (err: any) => {
      queryClient.invalidateQueries({ queryKey: ["agenda-events"] })
      sileo.error({
        title: "Error al responder",
        description:
          err?.response?.data?.message ||
          err?.message ||
          "No se pudo registrar tu respuesta de asistencia.",
      })
    },
  })
}
