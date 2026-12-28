import { DEFAULT_PERFORMANCE_LEVELS, type WizardFormState } from "@/components/application/modals/new-class/types"
import { validateTemplateForm } from "@/lib/grading-template"
import type { AcademicStructurePayload } from "@/types/academic-structure"

/** La escala tal como la arma una clase: el asistente usa la misma pantalla y las mismas reglas. */
export type DraftScale = Pick<
    WizardFormState,
    "evaluationType" | "minGrade" | "maxGrade" | "passingGrade" | "decimalPlaces" | "roundingMethod" | "performanceLevels"
>

export const DEFAULT_SCALE: DraftScale = {
    evaluationType: "quantitative",
    minGrade: 1,
    maxGrade: 5,
    passingGrade: 3,
    decimalPlaces: 1,
    performanceLevels: DEFAULT_PERFORMANCE_LEVELS,
}

export function scaleProblem(scale: DraftScale): string | null {
    const { errors } = validateTemplateForm({
        name: "Escala del colegio",
        description: "",
        scaleType: "Numeric",
        min: String(scale.minGrade),
        max: String(scale.maxGrade),
        passing: String(scale.passingGrade),
        decimals: String(scale.decimalPlaces),
        isDefault: true,
        levels: scale.performanceLevels.map((l) => ({
            key: l.id,
            name: l.name,
            shortCode: l.shortCode ?? "",
            min: String(l.minGrade),
            max: String(l.maxGrade),
            colorHex: l.colorHex,
        })),
    })
    if (scale.passingGrade <= scale.minGrade) return "La nota para aprobar debe ser mayor que la mínima."
    return errors.min ?? errors.max ?? errors.passing ?? errors.decimals ?? Object.values(errors.level)[0] ?? errors.levels ?? null
}

export const confirmedScale = (scale: DraftScale): AcademicStructurePayload["scale"] => ({
    minGrade: scale.minGrade,
    maxGrade: scale.maxGrade,
    passingGrade: scale.passingGrade,
    decimalPlaces: scale.decimalPlaces,
    performanceLevels: scale.performanceLevels.map((l) => ({
        name: l.name.trim(),
        shortCode: l.shortCode ?? null,
        minScore: l.minGrade,
        maxScore: l.maxGrade,
        colorHex: l.colorHex,
        description: l.description ?? null,
    })),
})
