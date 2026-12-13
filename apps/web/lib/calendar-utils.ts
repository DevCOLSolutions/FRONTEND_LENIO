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
