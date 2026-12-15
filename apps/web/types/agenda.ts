export enum CalendarEventType {
  General = 1,
  Class = 2,
  Exam = 3,
  Deadline = 4,
  Meeting = 5,
  Holiday = 6,
  Extracurricular = 7,
  Personal = 8,
}

export enum CalendarEventScope {
  WorkspaceWide = 1, // Todo el colegio / workspace
  Team = 2, // Equipo específico (docentes, directivos, etc.)
  SpecificAttendees = 3, // Asistentes invitados específicos
  Personal = 4, // Solo visible para el creador
  Class = 5, // Asociado a una clase académica
}

export enum EventAttendanceStatus {
  Pending = 1,
  Accepted = 2,
  Declined = 3,
  Tentative = 4,
}

export interface CalendarEventAttendee {
  userId: string
  userName?: string
  userEmail?: string
  avatarUrl?: string | null
  status: "Pending" | "Accepted" | "Declined" | "Tentative" | string
  isOrganizer: boolean
}

export interface WorkspaceCalendarInfo {
  id: string
  name: string
  colorHex: string | null
  logoUrl: string | null
  type: string
}

export interface CalendarEventItem {
  id: string
  workspaceId: string
  workspaceName: string
  workspace?: WorkspaceCalendarInfo
  title: string
  description: string | null
  location: string | null
  meetingUrl: string | null
  colorHex: string
  startAtUtc: string // ISO 8601 UTC
  endAtUtc: string // ISO 8601 UTC
  isAllDay: boolean
  timezone: string
  type: string // Nombre del enum (ej. 'Meeting', 'Exam', 'Class')
  scope: string // Nombre del enum (ej. 'WorkspaceWide', 'Team')
  targetTeamId: string | null
  creatorId: string
  isCreator: boolean
  myAttendanceStatus: "Accepted" | "Declined" | "Tentative" | "Pending" | string | null
  attendeesCount: number
  attendees: CalendarEventAttendee[]
  createdAtUtc: string
  lastModifiedAtUtc: string | null
  /** Categoría que eligió la persona (o la de Clases para lo académico). */
  categoryId?: string | null
  categoryName?: string | null
  categoryColorHex?: string | null
  /** Lo académico (clases del horario) se ve, pero no se edita ni se borra. */
  isReadOnly?: boolean
}

/** Categoría de la agenda: la base inicial es editable y cada docente crea las suyas. */
export interface EventCategory {
  id: string
  name: string
  colorHex: string
  icon?: string | null
  sortOrder: number
  /** Marca las de la base inicial (`class`, `exam`, `meeting`, `activity`, `personal`). */
  systemKey?: string | null
  /** Es lo que proyecta el horario de las clases: no se puede borrar. */
  isReadOnlySource: boolean
  eventsCount?: number
}

export interface EventCategoryPayload {
  name: string
  colorHex: string
  icon?: string | null
  sortOrder?: number
}

export interface CreateCalendarEventPayload {
  title: string
  startAtUtc: string
  endAtUtc: string
  type?: CalendarEventType
  scope?: CalendarEventScope
  description?: string | null
  location?: string | null
  meetingUrl?: string | null
  colorHex?: string | null
  isAllDay?: boolean
  timezone?: string | null
  targetTeamId?: string | null
  attendeeUserIds?: string[] | null
  categoryId?: string | null
}

export interface UpdateCalendarEventPayload {
  title: string
  startAtUtc: string
  endAtUtc: string
  type?: CalendarEventType
  scope?: CalendarEventScope
  description?: string | null
  location?: string | null
  meetingUrl?: string | null
  colorHex?: string | null
  isAllDay?: boolean
  timezone?: string | null
  targetTeamId?: string | null
  categoryId?: string | null
}

export type CalendarViewType = "month" | "week" | "day" | "agenda" | "year"
