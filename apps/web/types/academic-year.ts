export type CalendarType = "A" | "B"
export type AcademicYearStatus = "active" | "planning" | "closed" | "archived"
export type PeriodStatus = "open" | "closed" | "upcoming"
export type PeriodPreset = "4_bimonthly" | "3_trimesters" | "2_semesters" | "custom"

export interface AcademicPeriodItem {
    id: string
    name: string
    periodNumber: number
    weightPercentage: number
    startDate: string
    endDate: string
    gradingDeadline?: string
    status: PeriodStatus
}

export interface SchoolYearTemporalityConfig {
    academicYear: number
    calendarType: CalendarType
    status: "in_progress" | "planning" | "closed"
    startDate: string
    endDate: string
    weeksCount: number
    allowPostClosureEdits: boolean
    autoCloseOnDeadline: boolean
    notifyBeforeDeadline: boolean
    periods: AcademicPeriodItem[]
}

export interface AcademicYear {
    id: string
    workspaceId: string
    name: string
    yearNumber: number
    calendarType: CalendarType
    status: AcademicYearStatus
    isCurrentActive: boolean
    startDate: string
    endDate: string
    description?: string | null
    weeksCount: number
    createdAtUtc: string
    temporality: SchoolYearTemporalityConfig
    classesCount?: number
    groupsCount?: number
    studentsCount?: number
    currentPeriod?: AcademicPeriodItem | null
}

export interface CreateAcademicYearPayload {
    name: string
    yearNumber: number
    /** Opcional: un año escolar puede no seguir ni el calendario A ni el B. */
    calendarType?: CalendarType | null
    status?: AcademicYearStatus
    isCurrentActive?: boolean
    startDate: string
    /** Opcional: se puede definir cuando se conozca la fecha de cierre. */
    endDate?: string | null
    description?: string | null
    preset?: PeriodPreset
    periodSetupType?: "institutional_template" | "custom"
    periods?: AcademicPeriodItem[]
}

export interface UpdateAcademicYearPayload {
    name: string
    startDate: string
    endDate: string
    code?: string | null
    description?: string | null
}

export interface AcademicCalendarPeriodTemplateItem {
    name: string
    periodNumber: number
    weightPercentage: number
    targetWeeks?: number | null
    gradingDaysAfterEnd?: number | null
}

export interface AcademicCalendarTemplate {
    id: string
    workspaceId: string
    name: string
    description?: string | null
    calendarType: CalendarType
    totalWeeks?: number | null
    isDefault: boolean
    periods: AcademicCalendarPeriodTemplateItem[]
    createdAtUtc?: string
    lastModifiedAtUtc?: string | null
}
