import type { AiUserContextFields } from "@/types/ai"

/** Textos de los cuatro campos del contexto. Los ejemplos son solo de redacción, no datos de nadie. */
export const USER_CONTEXT_FIELDS: { key: keyof AiUserContextFields; label: string; hint: string; placeholder: string }[] = [
  { key: "responseStyle", label: "Cómo quieres que te responda", hint: "Tono, extensión y formato.", placeholder: "Respuestas breves y con listas. Trátame de tú." },
  { key: "practice", label: "Sobre tu práctica", hint: "Cómo y con quién trabajas.", placeholder: "Enseño en una escuela rural con grupos multigrado." },
  { key: "pedagogicalPreferences", label: "Preferencias pedagógicas", hint: "Enfoques que usas.", placeholder: "Trabajo por proyectos y evalúo con rúbricas analíticas." },
  { key: "fixedInstructions", label: "Instrucciones fijas", hint: "Reglas que siempre debe seguir.", placeholder: "Siempre propón una actividad de cierre." },
]


export function countWords(text: string): number {
  const trimmed = text.trim()
  return trimmed ? trimmed.split(/\s+/).length : 0
}

export function totalWords(fields: AiUserContextFields): number {
  return USER_CONTEXT_FIELDS.reduce((sum, f) => sum + countWords(fields[f.key]), 0)
}
