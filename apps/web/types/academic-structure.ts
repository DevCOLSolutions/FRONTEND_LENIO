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
    subjects: { name: string; code: string | null; suggested: SchoolStage[] }[]
}

/** Si el colegio ya tiene estructura académica y, si no, qué le sugerimos. */
export interface AcademicStructure {
    isSetUp: boolean
    years: OpenYear[]
    grades: { name: string; shortCode: string | null; stage: SchoolStage; isExisting: boolean }[]
    areas: SuggestedArea[]
}

export interface AcademicStructurePayload {
    year: { academicYearPublicId: string | null; name: string | null; startDate: string | null; endDate: string | null; calendar: string | null }
    periods: { name: string; startDate: string; endDate: string; weightPercentage: number }[]
    grades: { key: string; name: string; shortCode: string | null; stage: SchoolStage }[]
    areas: { name: string; code: string | null; isBasic: boolean; subjects: { name: string; code: string | null; gradeKeys: string[] }[] }[]
    courses: { gradeKey: string; name: string }[]
    scale: { minGrade: number; maxGrade: number; basicFrom: number; highFrom: number; superiorFrom: number; decimalPlaces: number } | null
}

export interface AcademicStructureResult {
    academicYearId: string
    academicYearName: string
    grades: number
    areas: number
    subjects: number
    courses: number
}
