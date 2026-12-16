"use client"
import { AiActionCardView } from "@/components/application/assistant/ai-action-card"
import type { AiPendingActionView } from "@/types/ai"

/** Vista de prueba de las tarjetas de propuesta de IA de Lenio. Datos de ejemplo; se borra cuando ya no haga falta. */
const base = { actionId: "1", toolName: "t", summary: "s", expiresAtUtc: "2026-12-20T00:00:00Z", status: "pending" } as const
const ev = { title: "Reunión de padres", type: "Meeting", typeLabel: "Reunión", isAllDay: false, startLocal: "2026-12-18T15:00", endLocal: "2026-12-18T16:00" }
const items: AiPendingActionView[] = [
  { ...base, card: { kind: "calendarEvent", operation: "create", event: ev } },
  { ...base, card: { kind: "calendarEvent", operation: "update", event: ev, changes: [{ field: "startLocal", label: "Hora", before: "jue 17 dic, 3:00 p. m.", after: "vie 18 dic, 3:00 p. m." }], conflict: { title: "Examen de 8.º", startLocal: "2026-12-18T15:30", endLocal: "2026-12-18T16:30" } } },
  { ...base, card: { kind: "calendarEvent", operation: "delete", event: { ...ev, title: "Examen de matemáticas", type: "Exam", typeLabel: "Evaluación" } } },
  { ...base, status: "approving", card: { kind: "calendarEvent", operation: "create", event: { ...ev, type: "Extracurricular", typeLabel: "Extracurricular", title: "Taller de robótica" } } },
  { ...base, status: "approved", resultMessage: "Creamos el evento en tu agenda.", resultEntityType: "calendarEvent", card: { kind: "calendarEvent", operation: "create", event: { ...ev, type: "Deadline", typeLabel: "Entrega", title: "Entregar notas", isAllDay: true, startLocal: "2026-12-19" } } },
  { ...base, status: "rejected", card: { kind: "calendarEvent", operation: "create", event: { ...ev, type: "Personal", typeLabel: "Personal", title: "Cita médica" } } },
  { ...base, status: "failed", errorMessage: "No pudimos crear el evento en tu agenda.", card: { kind: "calendarEvent", operation: "update", event: ev, changes: [{ field: "title", label: "Título", before: "Reunión", after: "Reunión de padres" }] } },
  { ...base, fields: [{ label: "Título", value: "Reunión" }], summary: "Crear un evento" },
]
export default function Page() {
  return <div className="mx-auto flex max-w-xl flex-col gap-4 p-6">{items.map((a, i) => <AiActionCardView key={i} action={a} onResolve={() => {}} />)}</div>
}
