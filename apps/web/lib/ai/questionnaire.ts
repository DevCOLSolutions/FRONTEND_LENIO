import type { AiQuestionnaire, AiQuestionnaireAnswer } from "@/types/ai"

/** Lee lo que la persona respondió: lo elegido va en `answers` y lo que escribió en `custom`. */
export function readQuestionnaireAnswer(questionnaire: AiQuestionnaire, data: FormData): AiQuestionnaireAnswer {
  const answers: Record<string, string | string[]> = {}
  const custom: Record<string, string> = {}
  for (const item of questionnaire.items) {
    const known = new Set(item.choices.map((c) => c.value))
    const values = data.getAll(item.name).filter((v): v is string => typeof v === "string" && v.trim() !== "")
    const chosen = values.filter((v) => known.has(v))
    const written = values.find((v) => !known.has(v))
    if (chosen.length > 0) answers[item.name] = item.multiple ? chosen : chosen[0]!
    if (written) custom[item.name] = written.trim()
  }
  return { answers, ...(Object.keys(custom).length > 0 ? { custom } : {}) }
}

/** "0,8 s" o "12 s": cuánto tardó un paso. */
export function formatStepDuration(ms: number | null | undefined): string | null {
  if (ms === null || ms === undefined || ms < 0) return null
  const seconds = ms / 1000
  if (seconds < 10) return `${seconds.toFixed(1).replace(".", ",")} s`
  return `${Math.round(seconds)} s`
}

const stripQuestionMarks = (text: string) => text.replace(/^¿/, "").replace(/\?$/, "").trim()

/** Lo que la persona respondió, en líneas legibles: "Para qué grado es la clase: Sexto". */
export function summarizeAnswers(questionnaire: AiQuestionnaire, answer: AiQuestionnaireAnswer): string[] {
  const lines: string[] = []
  for (const item of questionnaire.items) {
    const chosen = answer.answers[item.name]
    const values = chosen === undefined ? [] : Array.isArray(chosen) ? chosen : [chosen]
    const labels = values.map((v) => item.choices.find((c) => c.value === v)?.label ?? v)
    const written = answer.custom?.[item.name]
    if (written) labels.push(written)
    if (labels.length > 0) lines.push(`${stripQuestionMarks(item.prompt)}: ${labels.join(", ")}`)
  }
  return lines
}

/** El texto que se ve como mensaje de la persona al responder un cuestionario. */
export function answerMessage(questionnaire: AiQuestionnaire, answer: AiQuestionnaireAnswer): string {
  if (answer.skipped) return "Prefiero omitir estas preguntas."
  return summarizeAnswers(questionnaire, answer).join("\n") || "Respondí las preguntas."
}

const STORED_QUESTIONNAIRE_STATUS: Record<string, NonNullable<AiQuestionnaire["status"]>> = {
  Pending: "pending",
  Answered: "answered",
  Skipped: "skipped",
  Expired: "expired",
}

/** Cuestionario tal como lo devuelve una conversación guardada. */
export interface StoredQuestionnaire {
  questionnaireId: string
  title?: string | null
  items: AiQuestionnaire["items"]
  status: string
  expiresAtUtc?: string | null
  answers?: unknown
}

/** Pasa un cuestionario guardado a lo que pinta el hilo. `now` es la hora actual, para saber si ya venció. */
export function storedQuestionnaireView(stored: StoredQuestionnaire, now: number): AiQuestionnaire {
  let status = STORED_QUESTIONNAIRE_STATUS[stored.status] ?? "expired"
  if (status === "pending" && stored.expiresAtUtc && new Date(stored.expiresAtUtc).getTime() <= now) status = "expired"
  const raw = stored.answers as { answers?: Record<string, string | string[]>; custom?: Record<string, string> } | null | undefined
  const answer: AiQuestionnaireAnswer | null = raw && typeof raw === "object" ? { answers: raw.answers ?? (raw as Record<string, string | string[]>), custom: raw.custom } : null
  const base: AiQuestionnaire = { questionnaireId: stored.questionnaireId, title: stored.title, items: stored.items, status }
  return status === "answered" && answer ? { ...base, answerSummary: summarizeAnswers(base, answer) } : base
}
