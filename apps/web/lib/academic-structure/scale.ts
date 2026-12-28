import type { AcademicStructurePayload } from "@/types/academic-structure"
import { parseDecimal } from "./year"

export type ScalePreset = "five" | "ten" | "hundred" | "words"

export interface DraftScale {
    preset: ScalePreset
    min: string
    basic: string
    high: string
    superior: string
    max: string
    decimals: number
}

/** Dónde empieza cada desempeño es una sugerencia: la ley deja que cada colegio lo defina. */
export const SCALE_PRESETS: Record<ScalePreset, DraftScale> = {
    five: { preset: "five", min: "1", basic: "3", high: "4", superior: "4,6", max: "5", decimals: 1 },
    ten: { preset: "ten", min: "1", basic: "6", high: "8", superior: "9,5", max: "10", decimals: 1 },
    hundred: { preset: "hundred", min: "0", basic: "60", high: "80", superior: "95", max: "100", decimals: 0 },
    words: { preset: "words", min: "", basic: "", high: "", superior: "", max: "", decimals: 1 },
}

export const formatGrade = (value: number, decimals: number) =>
    value.toLocaleString("es-CO", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })

/** Vacío cuando el colegio valora solo con desempeños, sin números. */
export function confirmedScale(scale: DraftScale): AcademicStructurePayload["scale"] {
    if (scale.preset === "words") return null
    return {
        minGrade: parseDecimal(scale.min),
        maxGrade: parseDecimal(scale.max),
        basicFrom: parseDecimal(scale.basic),
        highFrom: parseDecimal(scale.high),
        superiorFrom: parseDecimal(scale.superior),
        decimalPlaces: scale.decimals,
    }
}

export function scaleProblem(scale: DraftScale): string | null {
    const value = confirmedScale(scale)
    if (!value) return null
    const steps = [value.minGrade, value.basicFrom, value.highFrom, value.superiorFrom, value.maxGrade]
    if (steps.some((n) => !Number.isFinite(n) || n < 0 || n > 1000)) return "Escribe todas las notas de la escala."
    if (steps.some((n) => Number(n.toFixed(scale.decimals)) !== n))
        return scale.decimals === 0 ? "Esta escala usa notas sin decimales." : "Usa máximo un decimal en las notas."
    const ordered = steps.every((n, i) => i === 0 || (i === 4 ? n >= steps[i - 1]! : n > steps[i - 1]!))
    return ordered ? null : "Las notas deben ir de menor a mayor, de Bajo a Superior."
}

/** «Bajo: 1,0 a 2,9»: así se ve qué nota cae en cada desempeño. */
export function scaleLevels(scale: DraftScale): { name: string; range: string | null }[] {
    const names = ["Bajo", "Básico", "Alto", "Superior"]
    const value = scaleProblem(scale) ? null : confirmedScale(scale)
    if (!value) return names.map((name) => ({ name, range: null }))
    const step = 10 ** -scale.decimals
    const from = [value.minGrade, value.basicFrom, value.highFrom, value.superiorFrom]
    return names.map((name, i) => ({
        name,
        range: `${formatGrade(from[i]!, scale.decimals)} a ${formatGrade(i === 3 ? value.maxGrade : from[i + 1]! - step, scale.decimals)}`,
    }))
}
