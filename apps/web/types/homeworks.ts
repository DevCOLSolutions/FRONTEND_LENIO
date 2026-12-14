export type EstadoTarea = "draft" | "scheduled" | "published" | "closed" | "archived"

export type TipoEntrega = "sin-entrega" | "archivo" | "texto" | "archivo-texto" | "cuaderno" | "otra"

export interface AdjuntoTarea {
    id: string
    nombre: string
    tamano: number
}

/** Plazo extra para todo el curso o para estudiantes específicos */
export interface AmpliacionTarea {
    id: string
    para: "todos" | "especificos"
    estudiantesIds?: string[]
    hasta: string
}

export interface Tarea {
    id: string
    nanoId: string
    titulo: string
    descripcion?: string
    fechaLimite?: string      // dueAt
    fechaPublicacion: string  // publishedAt
    scheduledAt?: string      // solo si estado === "scheduled"
    tipoEntrega: TipoEntrega
    asignadaA: "todos" | "especificos"
    estudiantesIds?: string[]
    valoracionId?: string
    /** Cómo se entrega cuando tipoEntrega es "otra" (lo escribe el profesor) */
    entregaOtra?: string
    /** Color de la tarjeta (id de lenioPalette) */
    paletteId?: string
    creadoPorNombre?: string
    adjuntos?: AdjuntoTarea[]
    permitirTardias?: boolean
    ampliaciones?: AmpliacionTarea[]
    estado: EstadoTarea
    claseId: string
    creadoEn: string
    modificadoEn: string
    creadoPor: string
    /** Solo si está en la papelera: cuándo se eliminó y cuándo se borrará definitivamente */
    eliminadaEn?: string
    purgaEn?: string
    entregas?: number
    calificadas?: number
}

/* ---------- Contrato del backend (api/v1/classes/{classId}/assignments) ---------- */

export type AssignmentSubmissionTypeApi = "none" | "file" | "text" | "fileAndText" | "notebook" | "other"
export type AssignmentAudienceApi = "allClass" | "specificStudents"

export interface AssignmentAttachmentDto {
    id: string
    fileName: string
    sizeBytes: number
    contentType: string
    uploadedAtUtc: string
}

export interface AssignmentExtensionDto {
    id: string
    appliesTo: AssignmentAudienceApi
    studentIds: string[]
    newDueAtUtc: string
    createdAtUtc: string
}

export interface AssignmentDto {
    id: string
    title: string
    description: string | null
    dueAtUtc: string | null
    publishedAtUtc: string | null
    scheduledAtUtc: string | null
    status: EstadoTarea
    submissionType: AssignmentSubmissionTypeApi
    submissionOtherDescription: string | null
    allowLateSubmissions: boolean
    assignedTo: AssignmentAudienceApi
    studentIds: string[]
    attachments: AssignmentAttachmentDto[]
    extensions: AssignmentExtensionDto[]
    paletteId: string | null
    maxScore: number | null
    calendarEventPublicId: string | null
    academicPeriodPublicId: string | null
    evaluationCategoryPublicId: string | null
    /** Actividad de la planilla de valoraciones ligada a esta tarea (null si no se califica en la planilla) */
    gradebookNodeId?: string | null
    createdByName: string
    createdAtUtc: string
    lastModifiedAtUtc: string | null
    /** Solo si está en la papelera */
    deletedAtUtc?: string | null
    purgeAtUtc?: string | null
    submissionsCount: number
    gradedCount: number
    targetCount: number
}

export interface CreateAssignmentPayload {
    title: string
    description?: string
    dueAtUtc?: string
    status: "draft" | "scheduled" | "published"
    scheduledAtUtc?: string
    submissionType: AssignmentSubmissionTypeApi
    submissionOtherDescription?: string
    allowLateSubmissions: boolean
    assignedTo: AssignmentAudienceApi
    studentIds?: string[]
    extensions?: { appliesTo: AssignmentAudienceApi; newDueAtUtc: string; studentIds?: string[] }[]
    paletteId?: string
    /** Periodo y eje o instrumento de la planilla donde se crea la actividad; sin ellos la tarea no se califica en la planilla */
    academicPeriodPublicId?: string
    gradebookParentNodeId?: string
}
