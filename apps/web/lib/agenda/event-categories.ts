import { apiClient } from "@/lib/api"
import type { CalendarEventItem, EventCategory, EventCategoryPayload } from "@/types/agenda"

const BASE = "/agenda/categories"

export const eventCategoriesApi = {
  list: async (): Promise<EventCategory[]> => {
    const res = await apiClient.get<EventCategory[] | { data: EventCategory[] }>(BASE)
    return Array.isArray(res) ? res : (res as { data?: EventCategory[] })?.data ?? []
  },
  create: (payload: EventCategoryPayload) => apiClient.post<EventCategory>(BASE, payload),
  update: (id: string, payload: EventCategoryPayload) => apiClient.put<EventCategory>(`${BASE}/${id}`, payload),
  remove: (id: string) => apiClient.delete(`${BASE}/${id}`),
}

/** Lo académico viene del horario de las clases (ids `cls_…`): se ve, pero no se edita ni se borra. */
export function isReadOnlyEvent(event: Pick<CalendarEventItem, "id" | "isReadOnly">): boolean {
  return event.isReadOnly ?? event.id.startsWith("cls_")
}

/** Pasadas estas horas desde que termina, un evento ya no se edita ni se elimina (regla del servidor: conserva el historial). */
export const PAST_EVENT_LOCK_HOURS = 24

/** true si el evento terminó hace más tiempo que el permitido para modificarlo. `nowMs` se recibe de fuera para no leer el reloj al pintar. */
export function isPastEventLocked(event: Pick<CalendarEventItem, "endAtUtc">, nowMs: number): boolean {
  const end = new Date(event.endAtUtc).getTime()
  return Number.isFinite(end) && end < nowMs - PAST_EVENT_LOCK_HOURS * 60 * 60 * 1000
}

/** Color con el que se pinta el evento: el de su categoría, o el propio si no tiene. */
export function eventColor(event: Pick<CalendarEventItem, "categoryColorHex" | "colorHex">): string {
  return event.categoryColorHex || event.colorHex
}

/** Quita los eventos de las categorías ocultas. Los que no tienen categoría siempre se ven. */
export function filterByVisibleCategories<T extends Pick<CalendarEventItem, "categoryId">>(
  events: T[],
  hiddenCategoryIds: ReadonlySet<string>
): T[] {
  if (hiddenCategoryIds.size === 0) return events
  return events.filter((e) => !e.categoryId || !hiddenCategoryIds.has(e.categoryId))
}

function localDayKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

/** Cuántos eventos toca cada día (un evento de varios días cuenta en cada uno). Clave `YYYY-MM-DD`. */
export function countEventsByDay(events: Pick<CalendarEventItem, "startAtUtc" | "endAtUtc">[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const e of events) {
    const start = new Date(e.startAtUtc)
    const end = new Date(e.endAtUtc)
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate())
    const cursor = new Date(start.getFullYear(), start.getMonth(), start.getDate())
    // Un evento que termina a medianoche exacta no toca el día siguiente.
    if (end > start && end.getHours() === 0 && end.getMinutes() === 0) last.setDate(last.getDate() - 1)
    let guard = 0
    while (cursor <= last && guard++ < 366) {
      const key = localDayKey(cursor)
      counts.set(key, (counts.get(key) ?? 0) + 1)
      cursor.setDate(cursor.getDate() + 1)
    }
  }
  return counts
}

/** Intensidad del mapa de calor (0 = sin eventos … 4 = el día más cargado del año). */
export function heatLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0
  const ratio = count / max
  if (ratio > 0.75) return 4
  if (ratio > 0.5) return 3
  if (ratio > 0.25) return 2
  return 1
}

/** Tipo del enum del backend que mejor corresponde a la categoría (para los eventos nuevos). */
export function eventTypeForCategory(systemKey?: string | null): number {
  switch (systemKey) {
    case "class":
      return 2
    case "exam":
      return 3
    case "meeting":
      return 5
    case "personal":
      return 8
    default:
      return 1
  }
}

/** Los próximos eventos: los que aún no terminan, del más cercano al más lejano. */
export function upcomingEvents<T extends Pick<CalendarEventItem, "startAtUtc" | "endAtUtc">>(
  events: T[],
  now: Date,
  limit: number
): T[] {
  return events
    .filter((e) => new Date(e.endAtUtc).getTime() >= now.getTime())
    .sort((a, b) => new Date(a.startAtUtc).getTime() - new Date(b.startAtUtc).getTime())
    .slice(0, limit)
}
