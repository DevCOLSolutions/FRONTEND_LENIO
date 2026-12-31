import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"
export * from "./schedule-cycles"

export type NivelEducativo =
    | "preescolar"
    | "primaria"
    | "secundaria"
    | "media"
    | "universitario"
    | "otro"
    | "Other"
    | "Primary"
    | "Secondary"
    | "HighSchool"
    | "University"

export type EstadoClase = "activa" | "archivada"
export type DiaSemana =
    | "lunes"
    | "martes"
    | "miercoles"
    | "jueves"
    | "viernes"
    | "sabado"
    | "domingo"

export interface HorarioClase {
    dia: DiaSemana
    horaInicio: string  // "06:50"
    horaFin: string     // "08:20"
}

/**
 * DTO devuelto directamente por la API del Backend (GET /api/v1/classes).
 */
export interface ClassDto {
    id: string
    workspaceId: string
    name: string
    subject: string
    grade: string
    academicYear: number
    teacherId: string
    teacherInvitationId?: string | null
    weeklyHours?: number | null
    description?: string | null
    colorHex: string
    icon?: string | null
    folderNodePublicId?: string
    sharedFolderNodePublicId?: string
    privateFolderNodePublicId?: string
    isArchived: boolean
    minGrade?: number
    maxGrade?: number
    passingGrade?: number
    decimalPlaces?: number
    gradingScaleType?: string
    academicPeriodsCount?: number
    evaluationCategoriesCount?: number
    performanceLevelsCount?: number
    enrolledStudentsCount?: number
    assignmentsCount?: number
    announcementsCount?: number
    canEdit?: boolean
    createdAtUtc: string
    lastModifiedAtUtc?: string | null
}

/**
 * Payload para crear una nueva clase (POST /api/v1/classes).
 */
export interface CreateClassPeriodDto {
    name: string
    periodNumber: number
    weightPercentage: number
    startDate?: string | null
    endDate?: string | null
}

export interface CreateClassEvaluationCategoryDto {
    name: string
    weightPercentage: number
    colorHex: string
    dropLowestScore: boolean
}

export interface CreateClassPerformanceLevelDto {
    name: string
    shortCode?: string | null
    minScore: number
    maxScore: number
    isPassing: boolean
    colorHex: string
}

export interface CreateClassDto {
    name: string
    gradeLevelId: string
    areaId?: string | null
    subjectId?: string | null
    newAreaName?: string | null
    newSubjectName?: string | null
    courseIdentifier?: string | null
    academicYear: number
    academicYearPublicId?: string | null
    description?: string | null
    paletteId?: string | null
    colorHex?: string | null
    iconId?: string | null
    icon?: string | null
    subject?: string | null
    grade?: string | null
    structureType?: string | null
    academicStructureType?: string | null
    periods?: CreateClassPeriodDto[] | null
    evaluationType?: string | null
    minGrade?: number | null
    maxGrade?: number | null
    passingGrade?: number | null
    decimalPlaces?: number | null
    roundingMethod?: string | null
    evaluationCategories?: CreateClassEvaluationCategoryDto[] | null
    performanceLevels?: CreateClassPerformanceLevelDto[] | null
    horario?: HorarioClase[] | null
    schedules?: HorarioClase[] | null
    lugar?: string | null
}

/**
 * Payload para configurar el sistema de evaluación de una clase (PUT /api/v1/classes/{classId}/grading-setup).
 */
export interface AcademicPeriodSetupDto {
    id?: string | null
    name: string
    periodNumber: number
    weightPercentage: number
    startDate?: string | null
    endDate?: string | null
    isClosed?: boolean
}

export interface EvaluationCategorySetupDto {
    id?: string | null
    name: string
    weightPercentage: number
    colorHex: string
    dropLowestScore: boolean
}

export interface PerformanceLevelSetupDto {
    name: string
    shortCode?: string | null
    minScore: number
    maxScore: number
    isPassing: boolean
    colorHex: string
    description?: string | null
}

export interface ClassGradingSetupDto {
    minGrade: number
    maxGrade: number
    passingGrade: number
    decimalPlaces: number
    gradingScaleType: number
    academicPeriods: AcademicPeriodSetupDto[]
    evaluationCategories: EvaluationCategorySetupDto[]
    performanceLevels: PerformanceLevelSetupDto[]
}


/**
 * Modelo de Clase utilizado en los componentes UI del Frontend.
 */
export interface Clase {
    // Identidad
    id: string
    nanoId: string
    codigo?: string

    // Información básica
    nombre: string
    name?: string
    descripcion?: string | null
    description?: string | null
    cantidadEstudiantes: number
    enrolledStudentsCount?: number
    estudiantesCount?: number

    // Nivel educativo y materia
    nivelEducativo?: NivelEducativo
    grado: string
    grade?: string
    /** Grupo o curso que escribió el docente (9A, 6-1). */
    courseIdentifier?: string | null
    area: string
    subject?: string
    año: number
    academicYear?: number
    /** Año escolar al que pertenece; distingue años que comparten número. */
    academicYearPublicId?: string | null
    anioAcademico?: number
    periodo?: string

    // Estado
    estado: EstadoClase
    isArchived?: boolean

    /** `false`: la persona la consulta, pero no puede cambiar nada. */
    canEdit?: boolean
    /** Es la clase de otro docente: puede corregir notas, pero dice por qué. */
    gradesNeedReason?: boolean

    // Relaciones
    workspaceId: string
    /** Vacío mientras el colegio no le asigne docente. */
    teacherId?: string | null
    /** A quién se la asignaron, si aún no acepta la invitación al colegio. */
    teacherInvitationId?: string | null
    /** Horas a la semana de su asignatura en el plan de estudios. */
    weeklyHours?: number | null

    // Carpetas del repositorio
    folderNodePublicId?: string
    sharedFolderNodePublicId?: string
    privateFolderNodePublicId?: string

    // Metadata visual y horarios
    creadoEn: string
    modificadoEn?: string | null
    createdAtUtc?: string
    lastModifiedAtUtc?: string | null
    paletteId?: string
    colorHex?: string
    lugar?: string
    iconId?: string
    icon?: string | null
    horario?: HorarioClase[]
    /** Ids del catálogo del colegio al que está ligada la clase. */
    subjectPublicId?: string | null
    gradeLevelPublicId?: string | null
    curriculumAreaPublicId?: string | null
}

/**
 * Variante tolerante del DTO de clase: acepta formas legacy (snake_case),
 * respuestas envueltas en `{ data: ... }` y campos alternativos de la UI.
 */
interface ClassDtoLegacy {
    canEdit?: boolean
    gradesNeedReason?: boolean
    teacherInvitationId?: string | null
    weeklyHours?: number | null
    courseIdentifier?: string | null
    id?: string
    classId?: string
    claseId?: string
    publicId?: string
    nanoId?: string
    codigo?: string
    name?: string
    nombre?: string
    description?: string | null
    descripcion?: string | null
    enrolledStudentsCount?: number
    cantidadEstudiantes?: number
    grade?: string
    grado?: string
    subject?: string
    area?: string
    subjectPublicId?: string | null
    gradeLevelPublicId?: string | null
    curriculumAreaPublicId?: string | null
    academicYear?: number
    academicYearPublicId?: string | null
    año?: number
    isArchived?: boolean
    estado?: EstadoClase
    workspaceId?: string
    workspacePublicId?: string
    teacherId?: string | null
    folderNodePublicId?: string
    sharedFolderNodePublicId?: string
    privateFolderNodePublicId?: string
    createdAtUtc?: string
    creadoEn?: string
    lastModifiedAtUtc?: string | null
    modificadoEn?: string
    colorHex?: string
    paletteId?: string
    icon?: string | null
    iconId?: string
    lugar?: string | null
    room?: string | null
    location?: string | null
    horario?: HorarioClase[]
    schedules?: HorarioClase[]
    schedule?: HorarioClase[]
    data?: ClassDtoLegacy | string
}

/**
 * Convierte un ClassDto del backend en el modelo Clase de UI.
 */
export function mapClassDtoToClase(dto: ClassDtoLegacy | string): Clase {
    if (!dto) {
        return {
            id: "",
            nanoId: "",
            codigo: "",
            nombre: "",
            cantidadEstudiantes: 0,
            grado: "",
            area: "",
            año: new Date().getFullYear(),
            estado: "activa",
            workspaceId: "",
            creadoEn: new Date().toISOString(),
        }
    }

    if (typeof dto === "string") {
        return {
            id: dto,
            nanoId: dto,
            codigo: dto,
            nombre: "",
            cantidadEstudiantes: 0,
            grado: "",
            area: "",
            año: new Date().getFullYear(),
            estado: "activa",
            workspaceId: "",
            creadoEn: new Date().toISOString(),
        }
    }

    const resolvedId =
        dto.id ||
        dto.classId ||
        dto.claseId ||
        dto.publicId ||
        dto.nanoId ||
        (dto.data && typeof dto.data === "object" ? dto.data.id || dto.data.classId || dto.data.publicId || dto.data.nanoId : undefined) ||
        (typeof dto.data === "string" ? dto.data : "") ||
        ""

    return {
        id: resolvedId,
        nanoId: resolvedId,
        codigo: dto.codigo || resolvedId,
        nombre: dto.name || dto.nombre || "",
        name: dto.name || dto.nombre || "",
        descripcion: dto.description || dto.descripcion || null,
        description: dto.description || dto.descripcion || null,
        cantidadEstudiantes: dto.enrolledStudentsCount ?? dto.cantidadEstudiantes ?? 0,
        enrolledStudentsCount: dto.enrolledStudentsCount ?? dto.cantidadEstudiantes ?? 0,
        grado: dto.grade || dto.grado || "",
        grade: dto.grade || dto.grado || "",
        area: dto.subject || dto.area || "",
        subject: dto.subject || dto.area || "",
        subjectPublicId: dto.subjectPublicId ?? null,
        gradeLevelPublicId: dto.gradeLevelPublicId ?? null,
        curriculumAreaPublicId: dto.curriculumAreaPublicId ?? null,
        courseIdentifier: dto.courseIdentifier ?? null,
        año: dto.academicYear || dto.año || new Date().getFullYear(),
        academicYear: dto.academicYear || dto.año || new Date().getFullYear(),
        academicYearPublicId: dto.academicYearPublicId ?? null,
        estado: dto.isArchived ? "archivada" : dto.estado || "activa",
        isArchived: dto.isArchived ?? (dto.estado === "archivada"),
        workspaceId: dto.workspaceId || dto.workspacePublicId || "",
        canEdit: dto.canEdit ?? true,
        gradesNeedReason: dto.gradesNeedReason ?? false,
        teacherId: dto.teacherId,
        teacherInvitationId: dto.teacherInvitationId ?? null,
        weeklyHours: dto.weeklyHours ?? null,
        folderNodePublicId: dto.folderNodePublicId,
        sharedFolderNodePublicId: dto.sharedFolderNodePublicId,
        privateFolderNodePublicId: dto.privateFolderNodePublicId,
        creadoEn: dto.createdAtUtc || dto.creadoEn || new Date().toISOString(),
        createdAtUtc: dto.createdAtUtc || dto.creadoEn || new Date().toISOString(),
        modificadoEn: dto.lastModifiedAtUtc || dto.modificadoEn,
        lastModifiedAtUtc: dto.lastModifiedAtUtc || dto.modificadoEn,
        colorHex: dto.colorHex || dto.paletteId || "#3E8B76",
        paletteId: dto.paletteId || dto.colorHex || "forest",
        // Las clases que crea el colegio no eligen ícono: lo sugerimos por la asignatura.
        iconId: dto.icon || dto.iconId || suggestClassEmojiId(dto.subject) || "book",
        icon: dto.icon || dto.iconId || "book",
        lugar: dto.lugar || dto.room || dto.location || undefined,
        horario: dto.horario || dto.schedules || dto.schedule || undefined,
    }
}