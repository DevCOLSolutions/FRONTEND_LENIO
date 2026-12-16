import { CalendarEventItem } from "@/types/agenda"

/**
 * Convierte un ISO UTC string a la fecha local en formato "YYYY-MM-DD"
 */
export function utcToLocalDateStr(isoString: string): string {
  try {
    const d = new Date(isoString)
    const year = d.getFullYear()
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const day = String(d.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  } catch {
    return ""
  }
}

/**
 * Convierte un ISO UTC string a la hora local en formato "HH:mm" (ej: "08:30")
 */
export function utcToLocalTimeStr(isoString: string): string {
  try {
    const d = new Date(isoString)
    const hours = String(d.getHours()).padStart(2, "0")
    const minutes = String(d.getMinutes()).padStart(2, "0")
    return `${hours}:${minutes}`
  } catch {
    return "00:00"
  }
}

/**
 * Formatea un rango de horas (ej: "08:00 - 09:30" o "Todo el día")
 */
export function formatEventTimeRange(event: CalendarEventItem): string {
  if (event.isAllDay) return "Todo el día"
  const start = utcToLocalTimeStr(event.startAtUtc)
  const end = utcToLocalTimeStr(event.endAtUtc)
  return `${start} - ${end}`
}

/**
 * Convierte fecha y hora local (ej. "2026-08-11" y "08:00") a ISO UTC String
 */
export function localDateTimeToUtcIso(dateStr: string, timeStr: string = "00:00"): string {
  const [year, month, day] = dateStr.split("-").map(Number)
  const [hours, minutes] = timeStr.split(":").map(Number)
  const localDate = new Date(year ?? 2026, (month ?? 1) - 1, day ?? 1, hours ?? 0, minutes ?? 0, 0)
  return localDate.toISOString()
}

/**
 * Obtiene la etiqueta amigable para el tipo de evento
 */
export function getEventTypeLabel(type: string): string {
  switch (type) {
    case "Class":
      return "Clase"
    case "Exam":
      return "Examen"
    case "Deadline":
      return "Entrega"
    case "Meeting":
      return "Reunión"
    case "Holiday":
      return "Feriado"
    case "Extracurricular":
      return "Extracurricular"
    case "Personal":
      return "Personal"
    default:
      return "General"
  }
}

export interface PositionedEvent<T> {
  event: T
  /** Minutos desde las 00:00 locales. */
  startMin: number
  /** Minutos desde las 00:00 locales; mínimo 30 minutos para que se pueda leer. */
  endMin: number
  /** Columna dentro del grupo de eventos que se cruzan, desde 0. */
  column: number
  /** Cuántas columnas tiene ese grupo. */
  columns: number
}

const MIN_EVENT_MINUTES = 30

const localMinutes = (iso: string): number => {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes()
}

/**
 * Coloca los eventos de un día en la cuadrícula por su hora. Los que se cruzan comparten
 * el ancho en columnas, para que ninguno tape a otro.
 */
export function layoutDayEvents<T extends { startAtUtc: string; endAtUtc: string }>(events: T[]): PositionedEvent<T>[] {
  const items = events
    .map((event) => {
      const startMin = localMinutes(event.startAtUtc)
      const rawEnd = localMinutes(event.endAtUtc)
      // Si termina otro día (o antes de empezar), se recorta al fin del día.
      const endMin = Math.min(24 * 60, Math.max(rawEnd > startMin ? rawEnd : 24 * 60, startMin + MIN_EVENT_MINUTES))
      return { event, startMin, endMin, column: 0, columns: 1 }
    })
    .sort((a, b) => a.startMin - b.startMin || b.endMin - a.endMin)

  let group: typeof items = []
  let groupEnd = 0
  const closeGroup = () => {
    const columns = group.reduce((max, i) => Math.max(max, i.column + 1), 1)
    for (const i of group) i.columns = columns
    group = []
  }

  for (const item of items) {
    if (group.length > 0 && item.startMin >= groupEnd) closeGroup()
    const used = new Set(group.filter((g) => g.endMin > item.startMin).map((g) => g.column))
    let column = 0
    while (used.has(column)) column++
    item.column = column
    group.push(item)
    groupEnd = Math.max(groupEnd, item.endMin)
  }
  closeGroup()
  return items
}
