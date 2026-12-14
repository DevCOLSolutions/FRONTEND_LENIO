/**
 * Tipos para Horarios Semanales, Ciclos Rotativos y Asistencia en Clases.
 */

/**
 * 1 = SkipAndShift: día sin clase (en rotativo no consume un día del ciclo).
 * 2 = SetDay: la fecha sigue el horario de otro día.
 * 3 = Ignore: la clase sí se da aunque el colegio marque el día como sin clase.
 */
export type CycleShiftAction = 1 | 2 | 3

/** Semanal: el horario es igual cada semana. Rotativo: Día 1 ... Día N, el ciclo se corre con los días sin clase. */
export type ScheduleMode = "Weekly" | "Rotating"

export interface ClassScheduleSlotInputDto {
    dayNumber: number // 1 = Lunes / Día 1, ..., 5 = Viernes / Día 5
    startTime: string // Formato "HH:mm" (ej. "07:00")
    endTime: string   // Formato "HH:mm" (ej. "08:30")
    room?: string | null
}

export interface ClassScheduleSlotResponse {
    id: string // PublicId
    dayNumber: number
    startTime: string // "07:00:00" o "07:00"
    endTime: string   // "08:30:00" o "08:30"
    room: string | null
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface ClassPeriodCycleExceptionResponse {
    id: string // PublicId
    date: string // "YYYY-MM-DD"
    reason: string
    action: CycleShiftAction
    newDayNumber: number | null // obligatorio si action === 2
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface ClassPeriodCycleConfigResponse {
    id: string
    academicPeriodPublicId: string
    scheduleMode: ScheduleMode
    cycleLength: number
    startDate: string // "YYYY-MM-DD"
    initialDayNumber: number // 1..cycleLength (solo rotativo)
    exceptions: ClassPeriodCycleExceptionResponse[]
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface ClassAttendanceRecordResponse {
    studentId: string
    studentFullName: string
    studentCode: string | null
    statusCode: string
    statusName: string
    statusColorHex: string
    remarks: string | null
}

export interface ClassAttendanceSessionResponse {
    id: string
    date: string // "YYYY-MM-DD"
    topic: string | null
    recordedByUserId: string
    totalStudents: number
    statusCounts: Record<string, number>
    records: ClassAttendanceRecordResponse[]
    createdAtUtc: string
    academicPeriodPublicId?: string | null
    scheduleSlotPublicId?: string | null
    startTime?: string | null
    endTime?: string | null
}

export interface ClassPeriodCycleDayResponse {
    date: string // "YYYY-MM-DD"
    dayOfWeek: number // 1 = Lunes, ..., 7 = Domingo
    /** Semanal: día de la semana; rotativo: día del ciclo. Null si no hay clase ese día. */
    cycleDayNumber: number | null
    isException: boolean
    exceptionAction: CycleShiftAction | null
    exceptionReason: string | null
    /** Día sin clase cargado por el colegio (distinto de una excepción de la clase) */
    isNonSchoolDay: boolean
    nonSchoolReason: string | null
    scheduleSlots: ClassScheduleSlotResponse[]
    attendanceSession: ClassAttendanceSessionResponse | null
}

export interface ClassPeriodCycleCalendarResponse {
    academicPeriodPublicId: string
    academicPeriodName: string
    startDate: string
    endDate: string
    scheduleMode: ScheduleMode
    cycleLength: number
    initialDayNumber: number
    days: ClassPeriodCycleDayResponse[]
}

export interface RecordClassAttendanceRequest {
    date: string // "YYYY-MM-DD"
    topic?: string | null
    academicPeriodPublicId?: string | null
    scheduleSlotPublicId?: string | null
    startTime?: string | null // "HH:mm"
    endTime?: string | null   // "HH:mm"
    attendance?: Array<{
        studentPublicId: string
        statusCode: string
        remarks?: string | null
    }> | null
}

/**
 * Constantes y configuración visual de estados de asistencia
 */
export interface AttendanceStatusOption {
    code: string
    label: string
    shortLabel: string
    colorHex: string
    bgLightClass: string
    textClass: string
    borderClass: string
}

export const ATTENDANCE_STATUSES: AttendanceStatusOption[] = [
    {
        code: "PRESENT",
        label: "Presente",
        shortLabel: "P",
        colorHex: "#10B981",
        bgLightClass: "bg-emerald-500/10 dark:bg-emerald-500/20",
        textClass: "text-emerald-700 dark:text-emerald-400",
        borderClass: "border-emerald-500/30",
    },
    {
        code: "LATE",
        label: "Tardanza",
        shortLabel: "T",
        colorHex: "#F59E0B",
        bgLightClass: "bg-amber-500/10 dark:bg-amber-500/20",
        textClass: "text-amber-700 dark:text-amber-400",
        borderClass: "border-amber-500/30",
    },
    {
        code: "ABSENT",
        label: "Ausente",
        shortLabel: "F",
        colorHex: "#EF4444",
        bgLightClass: "bg-red-500/10 dark:bg-red-500/20",
        textClass: "text-red-700 dark:text-red-400",
        borderClass: "border-red-500/30",
    },
    {
        code: "EXCUSED",
        label: "Justificado",
        shortLabel: "J",
        colorHex: "#3B82F6",
        bgLightClass: "bg-blue-500/10 dark:bg-blue-500/20",
        textClass: "text-blue-700 dark:text-blue-400",
        borderClass: "border-blue-500/30",
    },
]

export const DAYS_OF_WEEK_MAP: Record<number, string> = {
    1: "Lunes",
    2: "Martes",
    3: "Miércoles",
    4: "Jueves",
    5: "Viernes",
    6: "Sábado",
    7: "Domingo",
}

/** Nombre de un día del horario: "Lunes" en semanal, "Día 3" en rotativo. */
export function scheduleDayLabel(mode: ScheduleMode | undefined, dayNumber: number): string {
    if (mode === "Rotating") return `Día ${dayNumber}`
    return DAYS_OF_WEEK_MAP[dayNumber] ?? `Día ${dayNumber}`
}

/** Días que tiene el horario según el modo: 7 en semanal (lunes a domingo), N en rotativo. */
export function scheduleDayNumbers(mode: ScheduleMode | undefined, cycleLength: number): number[] {
    const count = mode === "Rotating" ? cycleLength : Object.keys(DAYS_OF_WEEK_MAP).length
    return Array.from({ length: count }, (_, i) => i + 1)
}

/** Primer día de fin de semana (ISO): sábado = 6, domingo = 7. */
export const WEEKEND_START_DAY = 6

/** Límites del largo de un ciclo rotativo, definidos y validados por el backend. */
export const CYCLE_LENGTH_LIMITS = { min: 2, max: 10 } as const

export interface WorkspaceScheduleSettings {
    defaultScheduleMode: ScheduleMode
    defaultCycleLength: number
}

export interface AcademicPeriodOption {
    id: string
    name: string
    periodNumber?: number
    startDate?: string | null
    endDate?: string | null
}

export type NonSchoolDaySource = "Manual" | "NationalHoliday"

export interface WorkspaceNonSchoolDay {
    id: string
    date: string // "YYYY-MM-DD"
    reason: string
    academicYearPublicId: string | null
    source: NonSchoolDaySource
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface NonSchoolDaySuggestion {
    date: string // "YYYY-MM-DD"
    name: string
    alreadyLoaded: boolean
}

export interface ImportNonSchoolDaysResult {
    created: number
    skipped: number
}

/** Resumen de asistencia de una franja (sin lista de estudiantes). */
export interface ClassAttendanceWeekSlotAttendance {
    sessionId: string
    totalStudents: number
    /** Claves en mayúsculas según el código de estado de la clase ("PRESENT", "ABSENT"...). */
    statusCounts: Record<string, number>
}

export interface ClassAttendanceWeekSlot {
    scheduleSlotId: string
    startTime: string // "HH:mm:ss"
    endTime: string // "HH:mm:ss"
    room: string | null
    attendance: ClassAttendanceWeekSlotAttendance | null
}

export interface ClassAttendanceWeekDay {
    date: string // "YYYY-MM-DD"
    dayOfWeek: number // 1 = lunes ... 7 = domingo
    periodId: string | null
    cycleDayNumber: number | null
    isNonSchoolDay: boolean
    nonSchoolReason: string | null
    isException: boolean
    exceptionAction: "SkipAndShift" | "SetDay" | "Ignore" | null
    exceptionReason: string | null
    slots: ClassAttendanceWeekSlot[]
}

export interface ClassAttendanceWeekPeriod {
    id: string
    name: string
    startDate: string
    endDate: string
    scheduleMode: ScheduleMode
    cycleLength: number
}

export interface ClassAttendanceWeekResponse {
    weekStart: string
    weekEnd: string
    previousWeekStart: string | null
    nextWeekStart: string | null
    periods: ClassAttendanceWeekPeriod[]
    days: ClassAttendanceWeekDay[]
}
