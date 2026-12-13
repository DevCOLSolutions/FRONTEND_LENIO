import type { EducationalStage } from "./academic-hierarchy"

export type AreaEvaluationRule =
    | "WeightedAverage"
    | "SimpleAverage"
    | "IndependentApproval"
    | "WeeklyHoursRatio"

export interface EducationSystem {
    id: string
    name: string
    countryCode: string
    description?: string
    isTemplate: boolean
    isActive?: boolean
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
}

export interface GradeLevel {
    id: string
    name: string
    shortCode: string
    order: number
    stage?: EducationalStage | string
    description?: string
    isActive: boolean
}

export interface SubjectItem {
    id: string
    areaId: string
    curriculumAreaId?: string
    name: string
    code?: string | null
    order: number
    description?: string | null
    isActive: boolean
    gradeId?: string | null
    academicGradeId?: string | null
    gradeName?: string
    academicGradeName?: string | null
    academicGradeShortCode?: string | null
    academicYearPublicId?: string | null
    weeklyHours?: number | null
    academicYear?: number
    isMandatory?: boolean
    type?: "Obligatoria" | "Optativa"
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
    effectiveWeightPercentage?: number
}

export interface CreateSubjectPayload {
    name: string
    order: number
    academicYear?: number
    academicYearPublicId?: string | null
    code?: string | null
    description?: string | null
    academicGradeId?: string | null
    weeklyHours?: number | null
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
    isMandatory?: boolean
}

export interface BulkCreateSubjectsPayload {
    name: string
    order?: number
    academicYear?: number
    academicYearPublicId?: string | null
    code?: string | null
    description?: string | null
    academicGradeIds?: string[] | null
    weeklyHours?: number | null
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
    isMandatory?: boolean
}

export interface CloneAnnualSubjectsPayload {
    sourceAcademicYear?: number
    targetAcademicYear?: number
    sourceAcademicYearPublicId?: string | null
    targetAcademicYearPublicId?: string | null
}

export interface CloneAnnualSubjectsResponse {
    clonedCount: number
    skippedCount: number
    sourceAcademicYear: number
    targetAcademicYear: number
}

export interface UpdateSubjectPayload {
    name: string
    order?: number
    academicYear?: number
    academicYearPublicId?: string | null
    areaId?: string | null
    code?: string | null
    description?: string | null
    academicGradeId?: string | null
    weeklyHours?: number
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
    isMandatory?: boolean
    isActive?: boolean
    clearWeightPercentage?: boolean
}

export interface AreaItem {
    id: string
    name: string
    code: string | null
    order: number
    description?: string | null
    isRequired: boolean
    isActive?: boolean
    evaluationRule?: AreaEvaluationRule
    evaluationRuleDescription?: string
    subjects: SubjectItem[]
}

export interface CurriculumResponse {
    educationSystem?: EducationSystem | null
    gradeLevels: GradeLevel[]
    areas: AreaItem[]
}

export interface CreateAreaPayload {
    name: string
    order: number
    code: string | null
    description: string | null
    isRequired: boolean
}

export interface CreateGradeLevelPayload {
    name: string
    order: number
    shortCode?: string | null
    stage?: EducationalStage | string
    description?: string | null
}


export interface SubjectWeightingItemPayload {
    subjectId: string
    weightPercentage?: number | null
    isRequiredForAreaApproval?: boolean
}

export interface ConfigureAreaWeightingPayload {
    evaluationRule: AreaEvaluationRule
    subjects?: SubjectWeightingItemPayload[]
}
