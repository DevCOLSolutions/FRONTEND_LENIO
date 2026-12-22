export type DesempenoAcademico = "bajo" | "basico" | "alto" | "superior"

export type EstadoEstudiante = "al-dia" | "en-riesgo" | "Active" | "Inactive"

export interface StudentStatusInfo {
    key: string
    label: string
    className: string
    dotClassName: string
}

export const STUDENT_STATUS_CONFIG = {
    Active: {
        key: "Active",
        label: "Activo",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200/80 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800/60",
        dotClassName: "bg-emerald-500",
    },
    Inactive: {
        key: "Inactive",
        label: "Inactivo",
        className: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800/60 dark:text-zinc-300 dark:border-zinc-700/60",
        dotClassName: "bg-zinc-400",
    },
    Withdrawn: {
        key: "Withdrawn",
        label: "Retirado",
        className: "bg-red-50 text-red-700 border-red-200/80 dark:bg-red-950/40 dark:text-red-400 dark:border-red-800/60",
        dotClassName: "bg-red-500",
    },
    Transferred: {
        key: "Transferred",
        label: "Trasladado",
        className: "bg-sky-50 text-sky-700 border-sky-200/80 dark:bg-sky-950/40 dark:text-sky-400 dark:border-sky-800/60",
        dotClassName: "bg-sky-500",
    },
    Graduated: {
        key: "Graduated",
        label: "Graduado",
        className: "bg-purple-50 text-purple-700 border-purple-200/80 dark:bg-purple-950/40 dark:text-purple-400 dark:border-purple-800/60",
        dotClassName: "bg-purple-500",
    },
    Suspended: {
        key: "Suspended",
        label: "Suspendido",
        className: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/60",
        dotClassName: "bg-amber-500",
    },
} as const satisfies Record<string, StudentStatusInfo>

export function getStudentStatusInfo(rawStatus?: string | number | boolean | null): StudentStatusInfo {
    if (rawStatus === true) return STUDENT_STATUS_CONFIG.Active
    if (rawStatus === false) return STUDENT_STATUS_CONFIG.Inactive

    if (typeof rawStatus === "number") {
        switch (rawStatus) {
            case 1:
                return STUDENT_STATUS_CONFIG.Active
            case 2:
                return STUDENT_STATUS_CONFIG.Withdrawn
            case 3:
                return STUDENT_STATUS_CONFIG.Transferred
            case 4:
                return STUDENT_STATUS_CONFIG.Graduated
            case 5:
                return STUDENT_STATUS_CONFIG.Suspended
            case 0:
                return STUDENT_STATUS_CONFIG.Inactive
            default:
                break
        }
    }

    const normalized = String(rawStatus || "").trim().toLowerCase()
    if (!normalized || normalized === "active" || normalized === "activo" || normalized === "1") {
        return STUDENT_STATUS_CONFIG.Active
    }
    if (normalized === "inactive" || normalized === "inactivo" || normalized === "0" || normalized === "false") {
        return STUDENT_STATUS_CONFIG.Inactive
    }
    if (normalized === "withdrawn" || normalized === "retirado" || normalized === "2") {
        return STUDENT_STATUS_CONFIG.Withdrawn
    }
    if (normalized === "transferred" || normalized === "trasladado" || normalized === "traslado" || normalized === "3") {
        return STUDENT_STATUS_CONFIG.Transferred
    }
    if (normalized === "graduated" || normalized === "graduado" || normalized === "4") {
        return STUDENT_STATUS_CONFIG.Graduated
    }
    if (normalized === "suspended" || normalized === "suspendido" || normalized === "5") {
        return STUDENT_STATUS_CONFIG.Suspended
    }
    if (normalized === "atrisk" || normalized === "en-riesgo" || normalized === "en riesgo") {
        return {
            key: "AtRisk",
            label: "En riesgo",
            className: "bg-amber-50 text-amber-700 border-amber-200/80 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800/60",
            dotClassName: "bg-amber-500",
        }
    }

    const formatted = normalized.charAt(0).toUpperCase() + normalized.slice(1)
    return {
        key: normalized,
        label: formatted,
        className: "bg-zinc-100 text-zinc-700 border-zinc-200 dark:bg-zinc-800/60 dark:text-zinc-300 dark:border-zinc-700/60",
        dotClassName: "bg-zinc-400",
    }
}

/**
 * DTO devuelto por la API: GET /api/v1/classes/{classId}/students
 */
export interface ClassStudentDto {
    transferredFromClassName?: string | null
    isTransferredGrade?: boolean
    leftAtUtc?: string | null
    leftReason?: string | null
    leftByName?: string | null
    hasHistory?: boolean
    studentId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode?: string | null
    email?: string | null
    status?: string | number | null // "Active" | "Inactive" | "Withdrawn" etc.
    isActive?: boolean | null
    profilePictureUrl?: string | null
    classObservations?: string | null
    enrolledAtUtc: string
    promedio?: number | null
    finalGrade?: number | null
    isPassing?: boolean | null
    performanceLevel?: string | null
    periodId?: string | null
    asistencia?: number | null
    desempeno?: DesempenoAcademico | null
}

/**
 * Payload para el endpoint PUT /api/v1/students/{studentId}
 */
export interface UpdateStudentPayload {
    firstName: string
    middleName?: string | null
    lastName: string
    secondSurname?: string | null
    studentCode?: string | null
    email?: string | null
    documentType: number // 0=None, 1=TI, 2=CC, 3=RC, 4=CE, 5=Passport
    documentNumber?: string | null
    documentIssueLocation?: string | null
    documentIssueDate?: string | null
    birthDate?: string | null // YYYY-MM-DD
    birthLocation?: string | null
    gender?: string | null
    nationality?: string | null
    bloodType?: string | null
    rhFactor?: string | null
    address?: string | null
    city?: string | null
    neighborhood?: string | null
    stratum?: number | null
    residenceZone?: string | null
    zone?: string | null
    fatherName?: string | null
    fatherDocumentType?: number | null
    fatherDocumentNumber?: string | null
    fatherPhone?: string | null
    fatherEmail?: string | null
    fatherAddress?: string | null
    fatherOccupation?: string | null
    motherName?: string | null
    motherDocumentType?: number | null
    motherDocumentNumber?: string | null
    motherPhone?: string | null
    motherEmail?: string | null
    motherAddress?: string | null
    motherOccupation?: string | null
    guardianName?: string | null
    guardianEmail?: string | null
    guardianPhone?: string | null
    guardianRelationship?: string | null
    guardianDocumentType?: number | null
    guardianDocumentNumber?: string | null
    guardianAddress?: string | null
    guardianOccupation?: string | null
    emergencyContactName?: string | null
    emergencyContactPhone?: string | null
    emergencyContactRelationship?: string | null
    secondaryEmergencyContactName?: string | null
    secondaryEmergencyContactPhone?: string | null
    secondaryEmergencyContactRelationship?: string | null
    healthProvider?: string | null
    eps?: string | null
    healthAffiliationRegime?: string | null
    affiliationRegime?: string | null
    disabilityType?: string | null
    hasPiar?: boolean | null
    simatCode?: string | null
    medicalNotes?: string | null
    generalObservations?: string | null
    isActive?: boolean | null
}

/**
 * DTO para el endpoint POST /api/v1/classes/{classId}/students/batch
 */
export interface BatchStudentItemDto {
    studentPublicId: string | null
    newStudentFirstName: string
    newStudentLastName: string
    newStudentCode: string | null
    newStudentEmail: string | null
    classObservations: string | null
}

export interface BatchEnrollStudentsPayload {
    students: BatchStudentItemDto[]
}

/**
 * DTO para matricular un estudiante o lista de estudiantes (compatibilidad)
 */
export interface EnrollStudentDto {
    firstName: string
    lastName?: string | null
    fullName?: string | null
    studentCode?: string | null
    email?: string | null
    classObservations?: string | null
    studentPublicId?: string | null
}

export interface CreateStudentPayload {
    firstName: string
    lastName: string
    studentCode?: string | null
    email?: string | null
    documentType: number
    documentNumber?: string | null
    birthDate?: string | null
    gender?: string | null
    address?: string | null
    city?: string | null
    guardianName?: string | null
    guardianEmail?: string | null
    guardianPhone?: string | null
    guardianRelationship?: string | null
    emergencyContactName?: string | null
    emergencyContactPhone?: string | null
    bloodType?: string | null
    medicalNotes?: string | null
    generalObservations?: string | null
}
export interface NextStudentCodeData {
    nextStudentCode: string
    prefix: string
    nextNumber: number
    totalStudents: number
    hasConfiguredCode: boolean
}

export interface NextStudentCodeResponse {
    data: NextStudentCodeData
    success: boolean
}

export interface UpdateStudentCodeSettingsRequest {
    prefix?: string
}

export interface Student {
    id: string
    workspaceId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode: string
    email?: string | null
    documentType?: string | number
    documentNumber?: string | null
    isActive: boolean
    createdAtUtc: string
    profilePictureUrl?: string | null
}

export interface StudentResponse {
    id: string
    workspaceId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode?: string | null
    email?: string | null
    documentType: string | number
    documentNumber?: string | null
    birthDate?: string | null
    gender?: string | null
    address?: string | null
    city?: string | null
    guardianName?: string | null
    guardianEmail?: string | null
    guardianPhone?: string | null
    guardianRelationship?: string | null
    emergencyContactName?: string | null
    emergencyContactPhone?: string | null
    bloodType?: string | null
    medicalNotes?: string | null
    generalObservations?: string | null
    isActive: boolean
    profilePictureUrl?: string | null
    createdAtUtc: string
    lastModifiedAtUtc?: string | null
}

export interface Estudiante {
    /** La definitiva del periodo llegó con un traslado desde esta clase. */
    transferredFromClassName?: string | null
    isTransferredGrade?: boolean
    leftAtUtc?: string | null
    leftReason?: string | null
    leftByName?: string | null
    hasHistory?: boolean
    // Identidad
    id: string
    studentId?: string
    nanoId: string
    nombre: string
    apellido: string
    fullName?: string
    codigo?: string | null
    email?: string | null
    profilePictureUrl?: string | null

    // Información institucional y privada
    documentType?: string | number | null
    documentNumber?: string | null
    birthDate?: string | null
    gender?: string | null
    address?: string | null
    city?: string | null
    guardianName?: string | null
    guardianEmail?: string | null
    guardianPhone?: string | null
    guardianRelationship?: string | null
    emergencyContactName?: string | null
    emergencyContactPhone?: string | null
    bloodType?: string | null
    medicalNotes?: string | null
    generalObservations?: string | null

    // Académico
    promedio: number
    finalGrade?: number | null
    isPassing?: boolean | null
    performanceLevel?: string | null
    periodId?: string | null
    asistencia: number // porcentaje 0-100
    desempeno: DesempenoAcademico

    // Estado
    estado: EstadoEstudiante
    status?: string
    isActive?: boolean
    classObservations?: string | null

    // Relaciones
    claseId: string

    // Auditoría
    creadoEn: string
    enrolledAtUtc?: string
    modificadoEn: string
    creadoPor: string
}

/**
 * Variante tolerante del DTO de estudiante: acepta campos alternativos
 * (snake_case, nombres legacy) presentes en respuestas antiguas de la API.
 */
interface StudentDtoLegacy {
    transferredFromClassName?: string | null
    isTransferredGrade?: boolean
    leftAtUtc?: string | null
    leftReason?: string | null
    leftByName?: string | null
    hasHistory?: boolean
    studentId?: string
    id?: string
    nanoId?: string
    firstName?: string
    lastName?: string
    fullName?: string
    nombre?: string
    apellido?: string
    studentCode?: string | null
    codigo?: string | null
    email?: string | null
    status?: string | number | null
    isActive?: boolean | null
    profilePictureUrl?: string | null
    classObservations?: string | null
    enrolledAtUtc?: string
    creadoEn?: string
    modificadoEn?: string
    creadoPor?: string
    promedio?: number | null
    finalGrade?: number | null
    isPassing?: boolean | null
    performanceLevel?: string | null
    periodId?: string | null
    asistencia?: number | null
    desempeno?: string | null
    estado?: EstadoEstudiante
    documentType?: string | number | null
    documentNumber?: string | null
    birthDate?: string | null
    gender?: string | null
    address?: string | null
    city?: string | null
    guardianName?: string | null
    guardianEmail?: string | null
    guardianPhone?: string | null
    guardianRelationship?: string | null
    emergencyContactName?: string | null
    emergencyContactPhone?: string | null
    bloodType?: string | null
    medicalNotes?: string | null
    generalObservations?: string | null
}

/**
 * Convierte un DTO de la API a la interfaz interna Estudiante
 */
export function mapStudentDtoToEstudiante(dto: StudentDtoLegacy, claseId: string): Estudiante {
    const studentId = dto.studentId || dto.id || dto.nanoId || `std_${Math.random().toString(36).slice(2, 9)}`
    let firstName = (dto.firstName || dto.nombre || "").trim()
    let lastName = (dto.lastName || dto.apellido || "").trim()
    const fullName = (dto.fullName || `${firstName} ${lastName}`.trim()) || "Estudiante"

    if (!firstName && fullName) {
        const parts = fullName.trim().split(/\s+/)
        if (parts.length === 1) {
            firstName = parts[0] ?? ""
            lastName = ""
        } else if (parts.length === 2) {
            firstName = parts[0] ?? ""
            lastName = parts[1] ?? ""
        } else {
            firstName = parts.slice(0, 2).join(" ")
            lastName = parts.slice(2).join(" ")
        }
    }

    const rawStatus = dto.status !== undefined && dto.status !== null
        ? String(dto.status)
        : (dto.isActive !== undefined ? (dto.isActive ? "Active" : "Inactive") : "Active")

    const isActive = typeof dto.isActive === "boolean"
        ? dto.isActive
        : (rawStatus.toLowerCase() === "active" || rawStatus === "1")

    const finalScore = typeof dto.finalGrade === "number"
        ? dto.finalGrade
        : (typeof dto.promedio === "number" ? dto.promedio : 0)

    const rawDesempeno = (dto.desempeno || dto.performanceLevel || "").trim().toLowerCase()
    let normalizedDesempeno: DesempenoAcademico = "bajo"
    if (rawDesempeno.includes("super")) normalizedDesempeno = "superior"
    else if (rawDesempeno.includes("alt")) normalizedDesempeno = "alto"
    else if (rawDesempeno.includes("basic")) normalizedDesempeno = "basico"
    else if (rawDesempeno.includes("baj")) normalizedDesempeno = "bajo"
    else {
        if (finalScore >= 4.6) normalizedDesempeno = "superior"
        else if (finalScore >= 4.0) normalizedDesempeno = "alto"
        else if (finalScore >= 3.0) normalizedDesempeno = "basico"
        else normalizedDesempeno = "bajo"
    }

    const officialPerformanceLevel = dto.performanceLevel || (
        normalizedDesempeno === "superior" ? "Superior" :
        normalizedDesempeno === "alto" ? "Alto" :
        normalizedDesempeno === "basico" ? "Básico" : "Bajo"
    )

    const isPassing = typeof dto.isPassing === "boolean"
        ? dto.isPassing
        : finalScore >= 3.0

    return {
        id: studentId,
        studentId: studentId,
        nanoId: studentId,
        nombre: firstName || "Estudiante",
        apellido: lastName,
        fullName: fullName,
        codigo: dto.studentCode || dto.codigo || null,
        email: dto.email || null,
        profilePictureUrl: dto.profilePictureUrl || null,
        documentType: dto.documentType ?? null,
        documentNumber: dto.documentNumber || null,
        birthDate: dto.birthDate || null,
        gender: dto.gender || null,
        address: dto.address || null,
        city: dto.city || null,
        guardianName: dto.guardianName || null,
        guardianEmail: dto.guardianEmail || null,
        guardianPhone: dto.guardianPhone || null,
        guardianRelationship: dto.guardianRelationship || null,
        emergencyContactName: dto.emergencyContactName || null,
        emergencyContactPhone: dto.emergencyContactPhone || null,
        bloodType: dto.bloodType || null,
        medicalNotes: dto.medicalNotes || null,
        generalObservations: dto.generalObservations || dto.classObservations || null,
        promedio: finalScore,
        finalGrade: finalScore,
        isPassing: isPassing,
        performanceLevel: officialPerformanceLevel,
        periodId: dto.periodId || null,
        transferredFromClassName: dto.transferredFromClassName || null,
        isTransferredGrade: Boolean(dto.isTransferredGrade),
        leftAtUtc: dto.leftAtUtc || null,
        leftReason: dto.leftReason || null,
        leftByName: dto.leftByName || null,
        hasHistory: Boolean(dto.hasHistory),
        asistencia: typeof dto.asistencia === "number" ? dto.asistencia : 0,
        desempeno: normalizedDesempeno,
        estado: dto.estado || (!isPassing && finalScore > 0 ? "en-riesgo" : (isActive ? "al-dia" : "en-riesgo")),
        status: rawStatus,
        isActive: isActive,
        classObservations: dto.classObservations || null,
        claseId: claseId,
        creadoEn: dto.enrolledAtUtc || dto.creadoEn || new Date().toISOString(),
        enrolledAtUtc: dto.enrolledAtUtc || new Date().toISOString(),
        modificadoEn: dto.modificadoEn || new Date().toISOString(),
        creadoPor: dto.creadoPor || "",
    }
}