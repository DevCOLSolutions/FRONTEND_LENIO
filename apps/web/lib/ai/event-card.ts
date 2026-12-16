import { lenioPalette } from "@/lib/palette"

const COLOR_BY_TYPE: Record<string, string> = {
  General: "navy",
  Meeting: "slate",
  Exam: "clay",
  Deadline: "amber",
  Extracurricular: "lavender",
  Personal: "sage",
}

/** Color de la franja de la tarjeta según el tipo de evento, tomado de la paleta de Lenio. */
export function eventBannerColor(type: string): { hex: string; text: string } {
  const id = COLOR_BY_TYPE[type] ?? "navy"
  const color = lenioPalette.find((c) => c.id === id) ?? lenioPalette[0]!
  return { hex: color.hex, text: color.text }
}

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
const WEEKDAYS = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]

const WEEKDAYS_FULL = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"]
const MONTHS_FULL = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"]

export interface LocalParts {
  day: number
  month: string
  weekday: string
  weekdayFull: string
  monthFull: string
  time: string | null
}

/** Separa "YYYY-MM-DDTHH:mm" (o solo la fecha) sin pasar por la zona horaria del navegador. */
export function parseLocal(value: string | undefined | null): LocalParts | null {
  const m = value?.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/)
  if (!m) return null
  const [, y, mo, d, h, mi] = m
  const weekday = new Date(Date.UTC(Number(y), Number(mo) - 1, Number(d))).getUTCDay()
  let time: string | null = null
  if (h !== undefined && mi !== undefined) {
    const hour = Number(h)
    time = `${hour % 12 === 0 ? 12 : hour % 12}:${mi} ${hour < 12 ? "a. m." : "p. m."}`
  }
  return { day: Number(d), month: MONTHS[Number(mo) - 1] ?? "", weekday: WEEKDAYS[weekday] ?? "", weekdayFull: WEEKDAYS_FULL[weekday] ?? "", monthFull: MONTHS_FULL[Number(mo) - 1] ?? "", time }
}

/** Texto del horario: "jue 18 dic · 3:00 p. m. – 4:00 p. m." o "Todo el día". */
export function formatEventWhen(startLocal: string, endLocal: string | undefined, isAllDay: boolean): string {
  const start = parseLocal(startLocal)
  if (!start) return ""
  const date = `${start.weekday} ${start.day} ${start.month}`
  if (isAllDay) return `${date} · Todo el día`
  const end = parseLocal(endLocal)
  const sameDay = end && endLocal?.slice(0, 10) === startLocal.slice(0, 10)
  if (!end) return `${date} · ${start.time ?? ""}`
  return sameDay ? `${date} · ${start.time} – ${end.time}` : `${date} · ${start.time} – ${end.weekday} ${end.day} ${end.month} · ${end.time}`
}

/** Fecha completa: "Viernes 18 de diciembre". */
export function formatEventDate(startLocal: string): string {
  const p = parseLocal(startLocal)
  return p ? `${p.weekdayFull} ${p.day} de ${p.monthFull}` : ""
}

/** Hora en su propia línea: "3:00 p. m. – 4:00 p. m.", "Todo el día" o, si termina otro día, con la fecha de fin. */
export function formatEventTime(startLocal: string, endLocal: string | undefined, isAllDay: boolean): string {
  if (isAllDay) return "Todo el día"
  const start = parseLocal(startLocal)
  if (!start?.time) return ""
  const end = parseLocal(endLocal)
  if (!end?.time) return start.time
  if (endLocal?.slice(0, 10) === startLocal.slice(0, 10)) return `${start.time} – ${end.time}`
  return `${start.time} – ${end.weekdayFull} ${end.day} de ${end.monthFull}, ${end.time}`
}
