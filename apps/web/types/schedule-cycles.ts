/**
 * Tipos para Horarios Semanales, Ciclos Rotativos y Asistencia en Clases.
 */

export type CycleShiftAction = 1 | 2 // 1 = SkipAndShift (Día no lectivo / Festivo que corre el ciclo), 2 = SetDay (Fuerza un día específico)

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
    action: CycleShiftAction // 1: SkipAndShift, 2: SetDay
    newDayNumber: number | null // 1..5 si action === 2
    createdAtUtc: string
    lastModifiedAtUtc: string | null
}

export interface ClassPeriodCycleConfigResponse {
    id: string
    academicPeriodPublicId: string
    startDate: string // "YYYY-MM-DD"
    initialDayNumber: number // 1..5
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
    cycleDayNumber: number | null // 1..5 (null si fin de semana o festivo SkipAndShift)
    isException: boolean
    exceptionAction: CycleShiftAction | null
    exceptionReason: string | null
    scheduleSlots: ClassScheduleSlotResponse[]
    attendanceSession: ClassAttendanceSessionResponse | null
}

export interface ClassPeriodCycleCalendarResponse {
    academicPeriodPublicId: string
    academicPeriodName: string
    startDate: string
    endDate: string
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

export const CYCLE_DAYS_MAP: Record<number, string> = {
    1: "Día 1",
    2: "Día 2",
    3: "Día 3",
    4: "Día 4",
    5: "Día 5",
}

export interface AcademicPeriodOption {
    id: string
    name: string
    periodNumber?: number
    startDate?: string | null
    endDate?: string | null
}
