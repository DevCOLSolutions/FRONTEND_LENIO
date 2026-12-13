export type EventType = "clase" | "reunion" | "examen" | "entrega" | "otro"

export type ViewMode = "month" | "week"

export interface CalendarEvent {
  id: string
  title: string
  type: EventType
  date: string // ISO string "YYYY-MM-DD"
  startTime: string // "08:00"
  endTime: string // "09:30"
  courseName?: string
  description?: string
  locationOrLink?: string
  color?: string
}

export interface GoogleCalendarSettings {
  isConnected: boolean
  connectedEmail: string
  autoSync: boolean
  syncClases: boolean
  syncReuniones: boolean
  syncExamenes: boolean
  lastSyncedAt?: string
}
