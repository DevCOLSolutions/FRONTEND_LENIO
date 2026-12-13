// features/classes/settings/types/class-settings.types.ts

// ---------- Tabs ----------

export type ClassSettingsTabKey =
    | "general"
    | "periods"
    | "evaluation"
    | "attendance"
    | "permissions"
    | "notifications";

// ---------- Shared primitives ----------

export type WeekDay =
    | "monday"
    | "tuesday"
    | "wednesday"
    | "thursday"
    | "friday"
    | "saturday";

export interface ClassScheduleBlock {
    id: string;
    day: WeekDay;
    startTime: string; // "07:00"
    endTime: string; // "08:30"
}

// ---------- General ----------

export interface GeneralSettings {
    name: string;
    subject: string;
    grade: string;
    icon: string;
    color: string;
    accessCode: string;
}

// ---------- Periods ----------

export interface AcademicPeriod {
    id: string;
    name: string; // "Periodo 1"
    order: number;
    startDate: string; // ISO date
    endDate: string; // ISO date
}

export interface PeriodsSettings {
    periodCount: number;
    periods: AcademicPeriod[];
    schedule: ClassScheduleBlock[];
}

// ---------- Evaluation ----------

export type EvaluationScaleType =
    | "men_desempeno" // Superior / Alto / Básico / Bajo
    | "numeric_0_5"
    | "numeric_0_10"
    | "custom";

export interface EvaluationComponent {
    id: string;
    name: string; // "Tareas", "Exámenes", "Participación"
    weight: number; // percentage, components must sum to 100
}

export interface EvaluationSettings {
    scaleType: EvaluationScaleType;
    components: EvaluationComponent[];
    allowsRecovery: boolean;
    recoveryMinScore: number | null;
}

// ---------- Attendance ----------

export type AttendanceRegistrationMode =
    | "per_session"
    | "per_day"
    | "per_block";

export interface AttendanceSettings {
    registrationMode: AttendanceRegistrationMode;
    absenceAlertThreshold: number; // number of absences before alert
    allowStudentJustification: boolean;
}

// ---------- Permissions ----------

export type ReportVisibility = "teacher_only" | "coordination" | "guardians";

export interface CoTeacher {
    id: string;
    userId: string;
    name: string;
    email: string;
    canEditSettings: boolean;
}

export interface PermissionsSettings {
    reportVisibility: ReportVisibility[];
    studentsSeeGradesRealtime: boolean;
    coTeachers: CoTeacher[];
}

// ---------- Notifications ----------

export interface NotificationsSettings {
    notifyOnAbsence: boolean;
    notifyOnOverdueTask: boolean;
    notifyOnPeriodClose: boolean;
}

// ---------- Aggregate ----------

export interface ClassSettings {
    classId: string;
    general: GeneralSettings;
    periods: PeriodsSettings;
    evaluation: EvaluationSettings;
    attendance: AttendanceSettings;
    permissions: PermissionsSettings;
    notifications: NotificationsSettings;
}

// ---------- Update payloads (per-tab save) ----------

export type UpdateGeneralSettingsPayload = GeneralSettings;
export type UpdatePeriodsSettingsPayload = PeriodsSettings;
export type UpdateEvaluationSettingsPayload = EvaluationSettings;
export type UpdateAttendanceSettingsPayload = AttendanceSettings;
export type UpdatePermissionsSettingsPayload = PermissionsSettings;
export type UpdateNotificationsSettingsPayload = NotificationsSettings;