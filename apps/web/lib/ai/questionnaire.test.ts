import { describe, expect, it } from "vitest"
import { answerMessage, formatStepDuration, readQuestionnaireAnswer, storedQuestionnaireView, summarizeAnswers } from "./questionnaire"

import type { AiQuestionnaire } from "@/types/ai"

const q: AiQuestionnaire = {
  questionnaireId: "q1",
  items: [
    { name: "grade", required: true, prompt: "Grado", choices: [{ value: "g6", label: "Sexto" }, { value: "g7", label: "Séptimo" }], input: { label: "Otro" } },
    { name: "areas", required: false, multiple: true, prompt: "Áreas", choices: [{ value: "a1", label: "A" }, { value: "a2", label: "B" }] },
  ],
}

const form = (entries: [string, string][]) => {
  const f = new FormData()
  for (const [k, v] of entries) f.append(k, v)
  return f
}

describe("readQuestionnaireAnswer", () => {
  it("separa lo elegido de lo escrito", () => {
    expect(readQuestionnaireAnswer(q, form([["grade", "g6"]]))).toEqual({ answers: { grade: "g6" } })
    expect(readQuestionnaireAnswer(q, form([["grade", "  Noveno  "]]))).toEqual({ answers: {}, custom: { grade: "Noveno" } })
  })
  it("las preguntas de varias opciones devuelven una lista y las saltadas no aparecen", () => {
    expect(readQuestionnaireAnswer(q, form([["grade", "g7"], ["areas", "a1"], ["areas", "a2"]]))).toEqual({ answers: { grade: "g7", areas: ["a1", "a2"] } })
  })
})

describe("formatStepDuration", () => {
  it("formatea en segundos con coma decimal", () => {
    expect(formatStepDuration(820)).toBe("0,8 s")
    expect(formatStepDuration(12_400)).toBe("12 s")
    expect(formatStepDuration(null)).toBeNull()
  })
})

describe("summarizeAnswers y answerMessage", () => {
  it("escribe cada respuesta con la etiqueta de la opción elegida", () => {
    const lines = summarizeAnswers(q, { answers: { grade: "g6" } })
    expect(lines).toEqual(["Grado: Sexto"])
  })
  it("incluye lo escrito y el texto de saltar", () => {
    expect(summarizeAnswers(q, { answers: {}, custom: { grade: "Noveno" } })).toEqual(["Grado: Noveno"])
    expect(answerMessage(q, { answers: {}, skipped: true })).toBe("Prefiero omitir estas preguntas.")
  })
})

describe("storedQuestionnaireView", () => {
  const stored = { questionnaireId: "q1", items: q.items, status: "Pending", expiresAtUtc: "2026-12-17T00:20:00Z" }
  it("vencido si pasó la hora límite", () => {
    expect(storedQuestionnaireView(stored, Date.parse("2026-12-17T00:30:00Z")).status).toBe("expired")
    expect(storedQuestionnaireView(stored, Date.parse("2026-12-17T00:10:00Z")).status).toBe("pending")
  })
  it("respondido con el resumen de lo respondido", () => {
    const view = storedQuestionnaireView({ ...stored, status: "Answered", answers: { answers: { grade: "g7" } } }, 0)
    expect(view.status).toBe("answered")
    expect(view.answerSummary).toEqual(["Grado: Séptimo"])
  })
})
