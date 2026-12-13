import { http, HttpResponse, delay } from "msw"
import {
  CalendarEventItem,
  CreateCalendarEventPayload,
  UpdateCalendarEventPayload,
  EventAttendanceStatus,
} from "@/types/agenda"

const CURRENT_USER_ID = "usr_k7x9m2"
const DEFAULT_WORKSPACE_ID = "DUTlRVSkJX3QNYZZqWi4C"

export const mockCalendarEvents: CalendarEventItem[] = [
  {
    id: "evt-1",
    workspaceId: DEFAULT_WORKSPACE_ID,
    workspaceName: "Colegio San José",
    workspace: {
      id: DEFAULT_WORKSPACE_ID,
      name: "Colegio San José",
      colorHex: "#1E3A8A",
      logoUrl: null,
      type: "school",
    },
    title: "Clase de Física: Laboratorio de Circuitos",
    description: "Práctica presencial en laboratorio B2 sobre circuitos en serie y paralelo.",
    location: "Laboratorio B2",
    meetingUrl: null,
    colorHex: "#3B82F6", // Blue
    startAtUtc: "2026-08-11T13:00:00.000Z", // 08:00 Local
    endAtUtc: "2026-08-11T14:30:00.000Z", // 09:30 Local
    isAllDay: false,
    timezone: "America/Bogota",
    type: "Class",
    scope: "Class",
    targetTeamId: null,
    creatorId: CURRENT_USER_ID,
    isCreator: true,
    myAttendanceStatus: "Accepted",
    attendeesCount: 24,
    attendees: [
      { userId: CURRENT_USER_ID, userName: "Tú (Docente)", status: "Accepted", isOrganizer: true },
      { userId: "usr_st_1", userName: "Ana Gómez", status: "Accepted", isOrganizer: false },
      { userId: "usr_st_2", userName: "Carlos Ruiz", status: "Pending", isOrganizer: false },
      { userId: "usr_st_3", userName: "María Torres", status: "Declined", isOrganizer: false },
    ],
    createdAtUtc: "2026-08-01T10:00:00.000Z",
    lastModifiedAtUtc: null,
  },
  {
    id: "evt-2",
    workspaceId: DEFAULT_WORKSPACE_ID,
    workspaceName: "Colegio San José",
    workspace: {
      id: DEFAULT_WORKSPACE_ID,
      name: "Colegio San José",
      colorHex: "#1E3A8A",
      logoUrl: null,
      type: "school",
    },
    title: "Comité de Evaluación de Ciencias",
    description: "Revisión periódica de notas y casos especiales del grado 10°.",
    location: "Google Meet",
    meetingUrl: "https://meet.google.com/abc-defg-hij",
    colorHex: "#8B5CF6", // Purple
    startAtUtc: "2026-08-11T16:00:00.000Z", // 11:00 Local
    endAtUtc: "2026-08-11T17:00:00.000Z", // 12:00 Local
    isAllDay: false,
    timezone: "America/Bogota",
    type: "Meeting",
    scope: "Team",
    targetTeamId: "team_ciencias",
    creatorId: "usr_coord_1",
    isCreator: false,
    myAttendanceStatus: "Pending",
    attendeesCount: 6,
    attendees: [
      { userId: "usr_coord_1", userName: "Coordinación Académica", status: "Accepted", isOrganizer: true },
      { userId: CURRENT_USER_ID, userName: "Tú", status: "Pending", isOrganizer: false },
      { userId: "usr_doc_2", userName: "Prof. Ramírez", status: "Accepted", isOrganizer: false },
    ],
    createdAtUtc: "2026-08-05T14:30:00.000Z",
    lastModifiedAtUtc: null,
  },
  {
    id: "evt-3",
    workspaceId: DEFAULT_WORKSPACE_ID,
    workspaceName: "Colegio San José",
    workspace: {
      id: DEFAULT_WORKSPACE_ID,
      name: "Colegio San José",
      colorHex: "#1E3A8A",
      logoUrl: null,
      type: "school",
    },
    title: "Examen Parcial de Matemáticas 11°B",
    description: "Evaluación de derivadas e integrales inmediatas.",
    location: "Aula 204",
    meetingUrl: null,
    colorHex: "#F59E0B", // Amber
    startAtUtc: "2026-08-13T14:30:00.000Z",
    endAtUtc: "2026-08-13T16:00:00.000Z",
    isAllDay: false,
    timezone: "America/Bogota",
    type: "Exam",
    scope: "Class",
    targetTeamId: null,
    creatorId: CURRENT_USER_ID,
    isCreator: true,
    myAttendanceStatus: "Accepted",
    attendeesCount: 28,
    attendees: [
      { userId: CURRENT_USER_ID, userName: "Tú", status: "Accepted", isOrganizer: true },
    ],
    createdAtUtc: "2026-08-02T08:00:00.000Z",
    lastModifiedAtUtc: null,
  },
  {
    id: "evt-4",
    workspaceId: DEFAULT_WORKSPACE_ID,
    workspaceName: "Colegio San José",
    workspace: {
      id: DEFAULT_WORKSPACE_ID,
      name: "Colegio San José",
      colorHex: "#1E3A8A",
      logoUrl: null,
      type: "school",
    },
    title: "Fecha Límite: Informe de Laboratorio Química",
    description: "Cierre de recepción digital en la plataforma.",
    location: null,
    meetingUrl: null,
    colorHex: "#10B981", // Emerald
    startAtUtc: "2026-08-14T05:00:00.000Z",
    endAtUtc: "2026-08-14T05:00:00.000Z",
    isAllDay: true,
    timezone: "America/Bogota",
    type: "Deadline",
    scope: "Class",
    targetTeamId: null,
    creatorId: CURRENT_USER_ID,
    isCreator: true,
    myAttendanceStatus: "Accepted",
    attendeesCount: 30,
    attendees: [],
    createdAtUtc: "2026-08-01T09:00:00.000Z",
    lastModifiedAtUtc: null,
  },
  {
    id: "evt-5-holiday",
    workspaceId: DEFAULT_WORKSPACE_ID,
    workspaceName: "Colegio San José",
    workspace: {
      id: DEFAULT_WORKSPACE_ID,
      name: "Colegio San José",
      colorHex: "#1E3A8A",
      logoUrl: null,
      type: "school",
    },
    title: "Feriado Nacional: Día de la Asunción",
    description: "Día no laborable institucional.",
    location: null,
    meetingUrl: null,
    colorHex: "#EF4444", // Red
    startAtUtc: "2026-08-17T05:00:00.000Z",
    endAtUtc: "2026-08-17T05:00:00.000Z",
    isAllDay: true,
    timezone: "America/Bogota",
    type: "Holiday",
    scope: "WorkspaceWide",
    targetTeamId: null,
    creatorId: "usr_admin",
    isCreator: false,
    myAttendanceStatus: null,
    attendeesCount: 150,
    attendees: [],
    createdAtUtc: "2026-01-01T00:00:00.000Z",
    lastModifiedAtUtc: null,
  },
  // Evento de otro Workspace (Visible en modo unificado)
  {
    id: "evt-uni-1",
    workspaceId: "ws_externo_2",
    workspaceName: "Instituto Bilingüe Cambridge",
    workspace: {
      id: "ws_externo_2",
      name: "Instituto Bilingüe Cambridge",
      colorHex: "#0D9488", // Teal
      logoUrl: null,
      type: "school",
    },
    title: "Capacitación Docente en Inteligencia Artificial",
    description: "Taller interactivo vía Zoom sobre diseño curricular con IA.",
    location: "Zoom Online",
    meetingUrl: "https://zoom.us/j/9876543210",
    colorHex: "#0D9488",
    startAtUtc: "2026-08-19T19:00:00.000Z", // 14:00 Local
    endAtUtc: "2026-08-19T21:00:00.000Z", // 16:00 Local
    isAllDay: false,
    timezone: "America/Bogota",
    type: "Extracurricular",
    scope: "WorkspaceWide",
    targetTeamId: null,
    creatorId: "usr_dir_cambridge",
    isCreator: false,
    myAttendanceStatus: "Accepted",
    attendeesCount: 45,
    attendees: [
      { userId: CURRENT_USER_ID, userName: "Tú", status: "Accepted", isOrganizer: false },
    ],
    createdAtUtc: "2026-08-04T11:00:00.000Z",
    lastModifiedAtUtc: null,
  },
]

export const agendaHandlers = [
  // 1. GET /api/v1/agenda (Workspace Activo)
  http.get("/api/v1/agenda", async ({ request }) => {
    await delay(120)
    const url = new URL(request.url)
    const typeParam = url.searchParams.get("type")
    const teamIdParam = url.searchParams.get("teamId")

    let list = mockCalendarEvents.filter(
      (e) => e.workspaceId === DEFAULT_WORKSPACE_ID
    )

    if (typeParam) {
      const typeNum = Number(typeParam)
      const typeMap: Record<number, string> = {
        1: "General",
        2: "Class",
        3: "Exam",
        4: "Deadline",
        5: "Meeting",
        6: "Holiday",
        7: "Extracurricular",
        8: "Personal",
      }
      const typeName = typeMap[typeNum]
      if (typeName) {
        list = list.filter((e) => e.type === typeName)
      }
    }

    if (teamIdParam) {
      list = list.filter((e) => e.targetTeamId === teamIdParam)
    }

    return HttpResponse.json({ data: list, isSuccess: true })
  }),

  // 2. GET /api/v1/agenda/unified (Multi-Workspace)
  http.get("/api/v1/agenda/unified", async ({ request }) => {
    await delay(150)
    const url = new URL(request.url)
    const typeParam = url.searchParams.get("type")

    let list = [...mockCalendarEvents]

    if (typeParam) {
      const typeNum = Number(typeParam)
      const typeMap: Record<number, string> = {
        1: "General",
        2: "Class",
        3: "Exam",
        4: "Deadline",
        5: "Meeting",
        6: "Holiday",
        7: "Extracurricular",
        8: "Personal",
      }
      const typeName = typeMap[typeNum]
      if (typeName) {
        list = list.filter((e) => e.type === typeName)
      }
    }

    return HttpResponse.json({ data: list, isSuccess: true })
  }),

  // 3. GET /api/v1/agenda/events/:eventId
  http.get("/api/v1/agenda/events/:eventId", async ({ params }) => {
    await delay(80)
    const { eventId } = params
    const event = mockCalendarEvents.find((e) => e.id === eventId)
    if (!event) {
      return new HttpResponse(null, { status: 404 })
    }
    return HttpResponse.json({ data: event, isSuccess: true })
  }),

  // 4. POST /api/v1/agenda/events (Crear)
  http.post("/api/v1/agenda/events", async ({ request }) => {
    await delay(180)
    const body = (await request.json()) as CreateCalendarEventPayload

    const typeMap: Record<number, string> = {
      1: "General",
      2: "Class",
      3: "Exam",
      4: "Deadline",
      5: "Meeting",
      6: "Holiday",
      7: "Extracurricular",
      8: "Personal",
    }

    const scopeMap: Record<number, string> = {
      1: "WorkspaceWide",
      2: "Team",
      3: "SpecificAttendees",
      4: "Personal",
      5: "Class",
    }

    const newEvent: CalendarEventItem = {
      id: `evt-${Date.now()}`,
      workspaceId: DEFAULT_WORKSPACE_ID,
      workspaceName: "Colegio San José",
      workspace: {
        id: DEFAULT_WORKSPACE_ID,
        name: "Colegio San José",
        colorHex: "#1E3A8A",
        logoUrl: null,
        type: "school",
      },
      title: body.title || "Nuevo evento",
      description: body.description || null,
      location: body.location || null,
      meetingUrl: body.meetingUrl || null,
      colorHex: body.colorHex || "#3B82F6",
      startAtUtc: body.startAtUtc,
      endAtUtc: body.endAtUtc,
      isAllDay: body.isAllDay ?? false,
      timezone: body.timezone || "America/Bogota",
      type: typeMap[body.type ?? 0] || "General",
      scope: scopeMap[body.scope ?? 0] || "WorkspaceWide",
      targetTeamId: body.targetTeamId || null,
      creatorId: CURRENT_USER_ID,
      isCreator: true,
      myAttendanceStatus: "Accepted",
      attendeesCount: body.attendeeUserIds?.length ? body.attendeeUserIds.length + 1 : 1,
      attendees: [
        { userId: CURRENT_USER_ID, userName: "Tú (Organizador)", status: "Accepted", isOrganizer: true },
      ],
      createdAtUtc: new Date().toISOString(),
      lastModifiedAtUtc: null,
    }

    mockCalendarEvents.unshift(newEvent)
    return HttpResponse.json({ data: newEvent, isSuccess: true }, { status: 201 })
  }),

  // 5. PUT /api/v1/agenda/events/:eventId (Actualizar)
  http.put("/api/v1/agenda/events/:eventId", async ({ params, request }) => {
    await delay(150)
    const { eventId } = params
    const body = (await request.json()) as UpdateCalendarEventPayload
    const idx = mockCalendarEvents.findIndex((e) => e.id === eventId)

    if (idx === -1) {
      return new HttpResponse(null, { status: 404 })
    }

    const current = mockCalendarEvents[idx]
    if (current) {
      const updated: CalendarEventItem = {
        ...current,
        title: body.title ?? current.title,
        description: body.description !== undefined ? body.description : current.description,
        location: body.location !== undefined ? body.location : current.location,
        meetingUrl: body.meetingUrl !== undefined ? body.meetingUrl : current.meetingUrl,
        colorHex: (body.colorHex ?? current.colorHex) as string,
        startAtUtc: body.startAtUtc ?? current.startAtUtc,
        endAtUtc: body.endAtUtc ?? current.endAtUtc,
        isAllDay: body.isAllDay ?? current.isAllDay,
        timezone: (body.timezone ?? current.timezone) as string,
        targetTeamId: body.targetTeamId !== undefined ? body.targetTeamId : current.targetTeamId,
        lastModifiedAtUtc: new Date().toISOString(),
      }

      mockCalendarEvents[idx] = updated
      return HttpResponse.json({ data: updated, isSuccess: true })
    }

    return new HttpResponse(null, { status: 404 })
  }),

  // 6. DELETE /api/v1/agenda/events/:eventId (Eliminar)
  http.delete("/api/v1/agenda/events/:eventId", async ({ params }) => {
    await delay(120)
    const { eventId } = params
    const idx = mockCalendarEvents.findIndex((e) => e.id === eventId)
    if (idx !== -1) {
      mockCalendarEvents.splice(idx, 1)
    }
    return new HttpResponse(null, { status: 204 })
  }),

  // 7. POST /api/v1/agenda/events/:eventId/respond (RSVP)
  http.post("/api/v1/agenda/events/:eventId/respond", async ({ params, request }) => {
    await delay(100)
    const { eventId } = params
    const body = (await request.json()) as { status: EventAttendanceStatus }
    const event = mockCalendarEvents.find((e) => e.id === eventId)

    if (event) {
      const statusMap: Record<number, string> = {
        1: "Pending",
        2: "Accepted",
        3: "Declined",
        4: "Tentative",
      }
      const newStatus = statusMap[body.status] || "Accepted"
      event.myAttendanceStatus = newStatus

      const myAttendee = event.attendees.find((a) => a.userId === CURRENT_USER_ID)
      if (myAttendee) {
        myAttendee.status = newStatus
      } else {
        event.attendees.push({
          userId: CURRENT_USER_ID,
          userName: "Tú",
          status: newStatus,
          isOrganizer: false,
        })
      }
    }

    return new HttpResponse(null, { status: 204 })
  }),
]
