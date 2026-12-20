import { HorarioClase, DiaSemana } from "@/types/classes"

export type EvaluationType = "quantitative" | "qualitative" | "percentage"

export type RoundingMethod = "standard" | "truncate" // "standard" = Aproximar, "truncate" = No aproximar

/**
 * Modelo de aproximación de valoraciones:
 * - "standard" (Aproximar): Redondeo matemático estándar
 * - "truncate" (No aproximar): Truncamiento directo sin redondear
 * Se aplica sobre el resultado final tras cálculos con precisión completa.
 */
export function applyGradeRounding(
    grade: number,
    decimalPlaces: number = 1,
    roundingMethod: RoundingMethod = "standard"
): number {
    const factor = Math.pow(10, decimalPlaces)
    if (roundingMethod === "truncate") {
        return Math.trunc(Number((grade * factor).toFixed(8))) / factor
    }
    return Math.round(Number((grade * factor).toFixed(8))) / factor
}

export interface PerformanceLevelItem {
    id: string
    name: string
    shortCode?: string | null
    minGrade: number
    maxGrade: number
    colorKey: "low" | "basic" | "high" | "superior" | "custom"
    colorHex: string
    label: string
    isPassing?: boolean
    description?: string | null
    /** Juicio valorativo que el docente escribe para este nivel; pasa a los descriptores de cada periodo al crear la clase. */
    descriptor?: string
}

export interface EvaluationCategoryItem {
    id?: string | null
    name: string
    weightPercentage: number
    colorHex: string
    dropLowestScore: boolean
}

/** Periodo que el docente define para su clase (peso = porcentaje que aporta a la nota final). */
export interface PeriodDraft {
    id: string
    name: string
    /** Texto tal como lo escribe el usuario; se convierte a número al validar y al enviar. */
    weightPercentage: string
    /** Formato yyyy-MM-dd (opcional) */
    startDate: string
    endDate: string
}

export interface WizardFormState {
    // Paso 1: Información Básica
    gradeLevelId: string
    areaId: string
    subjectId: string
    courseIdentifier: string
    name: string
    academicYear: number
    academicYearId: string
    description: string
    paletteId: string
    iconId: string
    isNameManuallyEdited: boolean
    /** Si el docente ya eligió el emoji; mientras no lo haga, se ajusta solo a la materia. */
    isIconManuallyEdited?: boolean
    schedules?: HorarioClase[]
    classroom?: string

    // Paso 2: Periodos
    periods: PeriodDraft[]

    // Paso 3: Evaluación
    evaluationType: EvaluationType
    minGrade: number
    maxGrade: number
    passingGrade: number
    decimalPlaces: number
    roundingMethod?: RoundingMethod
    performanceLevels: PerformanceLevelItem[]
    evaluationCategories?: EvaluationCategoryItem[]
    useInstitutionalConfig: boolean
}


export const DEFAULT_EVALUATION_CATEGORIES: EvaluationCategoryItem[] = [
    {
        id: null,
        name: "Evaluaciones Parciales",
        weightPercentage: 40.0,
        colorHex: "#3B82F6",
        dropLowestScore: false,
    },
    {
        id: null,
        name: "Talleres y Trabajos",
        weightPercentage: 40.0,
        colorHex: "#10B981",
        dropLowestScore: true,
    },
    {
        id: null,
        name: "Autoevaluación",
        weightPercentage: 20.0,
        colorHex: "#F59E0B",
        dropLowestScore: false,
    },
]

export const DEFAULT_PERFORMANCE_LEVELS: PerformanceLevelItem[] = [
    {
        id: "lvl-bajo",
        name: "Bajo",
        shortCode: "BAJ",
        minGrade: 1.0,
        maxGrade: 2.9,
        colorKey: "low",
        colorHex: "#EF4444",
        label: "Desempeño Bajo",
        isPassing: false,
        description: "No alcanza los objetivos mínimos",
    },
    {
        id: "lvl-basico",
        name: "Básico",
        shortCode: "BAS",
        minGrade: 3.0,
        maxGrade: 3.9,
        colorKey: "basic",
        colorHex: "#F59E0B",
        label: "Desempeño Básico",
        isPassing: true,
        description: "Alcanza los objetivos mínimos",
    },
    {
        id: "lvl-alto",
        name: "Alto",
        shortCode: "ALT",
        minGrade: 4.0,
        maxGrade: 4.5,
        colorKey: "high",
        colorHex: "#3B82F6",
        label: "Desempeño Alto",
        isPassing: true,
        description: "Desempeño óptimo",
    },
    {
        id: "lvl-superior",
        name: "Superior",
        shortCode: "SUP",
        minGrade: 4.6,
        maxGrade: 5.0,
        colorKey: "superior",
        colorHex: "#10B981",
        label: "Desempeño Superior",
        isPassing: true,
        description: "Desempeño sobresaliente",
    },
]

