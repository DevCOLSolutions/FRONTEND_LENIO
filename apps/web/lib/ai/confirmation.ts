import { formatEventDate, formatEventTime } from "@/lib/ai/event-card"
import type { AiActionCard } from "@/types/ai"

/** Frases de confirmación después de aprobar una propuesta. Cada tipo tiene siete para que no suene siempre igual. Todas hablan en primera persona del plural. */
const CLASS_CREATED = [
  "Listo, creamos {name}. Ya la ves en tu lista de clases.",
  "{name} quedó creada. Lo siguiente es agregar el horario y a tus estudiantes.",
  "Creamos {name} con la distribución de periodos que elegiste.",
  "Tu clase {name} ya existe. Puedes abrirla y empezar a organizarla.",
  "Hecho: {name} ya está en tu espacio. Falta sumar el horario y los estudiantes.",
  "Creamos {name}. Entra a la clase para agregar a tus estudiantes.",
  "Todo listo con {name}. Ya puedes abrirla y seguir desde ahí.",
]

const TEMPLATE_CREATED = [
  "Listo, creamos tu sistema de evaluación: {name}.",
  "{name} ya es parte de tus preferencias académicas.",
  "Hecho. Tu espacio ya tiene su sistema de evaluación: {name}.",
  "Creamos {name}. Ya puedes usarlo al crear tus clases.",
  "Tu sistema de evaluación {name} quedó guardado.",
  "Todo listo: {name} ya está disponible para tus clases.",
  "Guardamos {name}. Lo encuentras en Preferencias académicas.",
]

const EVENT_CREATED = [
  "Listo, creamos «{title}» para {when}.",
  "«{title}» ya está en tu agenda: {when}.",
  "Agendamos «{title}» para {when}.",
  "Hecho. «{title}» quedó en tu agenda {when}.",
  "Creamos «{title}». Te quedó para {when}.",
  "Tu agenda ya tiene «{title}» {when}.",
  "Todo listo: «{title}» quedó para {when}.",
]

const EVENT_UPDATED = [
  "Listo, actualizamos «{title}». Ahora es {when}.",
  "Cambiamos «{title}»: quedó para {when}.",
  "Hecho. «{title}» ya tiene los cambios.",
  "Actualizamos «{title}» como pediste.",
  "«{title}» quedó actualizado en tu agenda.",
  "Ya aplicamos los cambios a «{title}».",
  "Todo listo con «{title}»: ya está al día en tu agenda.",
]

const EVENT_DELETED = [
  "Listo, cancelamos «{title}».",
  "«{title}» ya no está en tu agenda.",
  "Hecho. Cancelamos «{title}».",
  "Quitamos «{title}» de tu agenda.",
  "Cancelamos «{title}». Si te equivocaste, puedes crearlo de nuevo.",
  "«{title}» quedó cancelado.",
  "Todo listo: cancelamos «{title}» y tu agenda quedó sin ese evento.",
]

/** Número estable a partir de un texto: la misma propuesta siempre elige la misma frase, también al recargar. */
export function stableIndex(seed: string, length: number): number {
  let hash = 0
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  return hash % length
}

const lowerFirst = (text: string) => (text ? text.charAt(0).toLowerCase() + text.slice(1) : text)

/** "el viernes 18 de diciembre a las 3:00 p. m." o "el viernes 18 de diciembre, todo el día". */
export function eventWhen(startLocal: string, endLocal: string | undefined, isAllDay: boolean): string {
  const date = lowerFirst(formatEventDate(startLocal))
  if (!date) return "la fecha que elegiste"
  if (isAllDay) return `el ${date}, todo el día`
  const time = formatEventTime(startLocal, endLocal, false).split(" – ")[0]
  return time ? `el ${date} a las ${time}` : `el ${date}`
}

function fill(template: string, values: Record<string, string>): string {
  // La hora termina en "p. m." y la frase en punto: se evita el doble punto.
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "").replace(/\.\.(?!\.)/g, ".")
}

/** El mensaje de confirmación de una propuesta aprobada, o `null` si no hay tarjeta que lo describa. */
export function confirmationMessage(card: AiActionCard | null | undefined, seed: string): string | null {
  if (!card) return null
  if (card.kind === "class") {
    const phrases = CLASS_CREATED
    return fill(phrases[stableIndex(seed, phrases.length)]!, { name: card.class.name })
  }
  if (card.kind === "gradingTemplate") {
    const phrases = TEMPLATE_CREATED
    return fill(phrases[stableIndex(seed, phrases.length)]!, { name: card.template.name })
  }
  const { event } = card
  const phrases = card.operation === "create" ? EVENT_CREATED : card.operation === "update" ? EVENT_UPDATED : EVENT_DELETED
  return fill(phrases[stableIndex(seed, phrases.length)]!, { title: event.title, when: eventWhen(event.startLocal, event.endLocal, event.isAllDay) })
}

export const CONFIRMATION_PHRASES = { TEMPLATE_CREATED, CLASS_CREATED, EVENT_CREATED, EVENT_UPDATED, EVENT_DELETED }
