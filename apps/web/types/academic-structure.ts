export type SchoolStage = "EarlyChildhood" | "Primary" | "Secondary" | "HighSchool"

export interface OpenYear {
    id: string
    name: string
    startDate: string
    endDate: string
    periods: { name: string; startDate: string; endDate: string; weightPercentage: number }[]
}

export interface SuggestedArea {
    name: string
    code: string | null
    /** La ley la pide en esos niveles. */
    isBasic: boolean
    stages: SchoolStage[]
    /** `suggested` son los números de los grados donde viene marcada; `offeredIn`, los niveles donde la ofrecemos. */
    subjects: { name: string; code: string | null; suggested: number[]; offeredIn: SchoolStage[] }[]
}

/** Si el colegio ya tiene estructura académica y, si no, qué le sugerimos. */
export interface AcademicStructure {
    isSetUp: boolean
    years: OpenYear[]
    grades: { name: string; shortCode: string | null; stage: SchoolStage; number: number; isExisting: boolean }[]
    areas: SuggestedArea[]
}

export interface AcademicStructurePayload {
    year: { academicYearPublicId: string | null; name: string | null; startDate: string | null; endDate: string | null; calendar: string | null }
    periods: { name: string; startDate: string; endDate: string; weightPercentage: number }[]
    grades: { key: string; name: string; shortCode: string | null; stage: SchoolStage }[]
    areas: { name: string; code: string | null; isBasic: boolean; subjects: { name: string; code: string | null; gradeKeys: string[] }[] }[]
    courses: { gradeKey: string; name: string }[]
    scale: {
        minGrade: number
        maxGrade: number
        passingGrade: number
        decimalPlaces: number
        performanceLevels: {
            name: string
            shortCode: string | null
            minScore: number
            maxScore: number
            colorHex: string
            description: string | null
        }[]
    } | null
}

export interface AcademicStructureResult {
    academicYearId: string
    academicYearName: string
    grades: number
    areas: number
    subjects: number
    courses: number
    classes: number
}
