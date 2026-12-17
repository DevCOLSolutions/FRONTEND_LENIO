import type { AiGradingTemplateCard } from "@/types/ai"

type Template = AiGradingTemplateCard["template"]
type Level = Template["levels"][number]

const SCALE_LABELS: Record<string, string> = {
  quantitative: "Numérica",
  qualitative: "Cualitativa",
  mixed: "Mixta",
  percentage: "Porcentual",
}

export const scaleTypeLabel = (type: string) => SCALE_LABELS[type] ?? "Personalizada"

/** Número con coma decimal y los decimales de la escala: 4,5 · 100. */
export function formatScore(value: number, decimals: number): string {
  return value.toLocaleString("es-CO", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
}

/** "1,0 a 2,9" */
export const levelRange = (level: Level, decimals: number) => `${formatScore(level.min, decimals)} a ${formatScore(level.max, decimals)}`

/** Ancho relativo de cada nivel en la barra de la escala (más ancho cuanto más puntos cubre). */
export function levelWeights(levels: { min: number; max: number }[], decimals: number): number[] {
  const step = 10 ** -decimals
  return levels.map((l) => Math.max(l.max - l.min + step, step))
}

/** Los niveles que empiezan en la nota para aprobar, o por encima, aprueban; los demás no. */
export function levelsWithPassing(levels: Level[], passing: number): Level[] {
  return levels.map((l) => ({ ...l, isPassing: l.min >= passing }))
}

/** La nota para aprobar debe estar dentro de la escala. */
export function isValidPassing(value: number, min: number, max: number): boolean {
  return Number.isFinite(value) && value >= min && value <= max
}

/** Lee un número escrito con coma o con punto; `NaN` si no es un número. */
export function parseScore(text: string): number {
  const normalized = text.trim().replace(",", ".")
  return normalized === "" ? Number.NaN : Number(normalized)
}
