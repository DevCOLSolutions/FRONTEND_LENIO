import type {
    AssignmentAudienceApi,
    AssignmentDto,
    AssignmentSubmissionTypeApi,
    CopyResultDto,
    CreateAssignmentPayload,
    Tarea,
    TipoEntrega,
} from "@/types/homeworks"

const TIPO_FROM_API: Record<AssignmentSubmissionTypeApi, TipoEntrega> = {
    none: "sin-entrega",
    file: "archivo",
    text: "texto",
    fileAndText: "archivo-texto",
    notebook: "cuaderno",
    other: "otra",
}

export const TIPO_TO_API: Record<TipoEntrega, AssignmentSubmissionTypeApi> = {
    "sin-entrega": "none",
    archivo: "file",
    texto: "text",
    "archivo-texto": "fileAndText",
    cuaderno: "notebook",
    otra: "other",
}

export const AUDIENCIA_FROM_API: Record<AssignmentAudienceApi, "todos" | "especificos"> = {
    allClass: "todos",
    specificStudents: "especificos",
}

export const AUDIENCIA_TO_API: Record<"todos" | "especificos", AssignmentAudienceApi> = {
    todos: "allClass",
    especificos: "specificStudents",
}

/** Convierte la respuesta del backend al modelo que usa la interfaz de tareas. */
export function mapAssignmentToTarea(dto: AssignmentDto, claseId: string): Tarea {
    return {
        id: dto.id,
        nanoId: dto.id,
        titulo: dto.title,
        descripcion: dto.description ?? undefined,
        fechaLimite: dto.dueAtUtc ?? undefined,
        fechaPublicacion: dto.publishedAtUtc ?? dto.createdAtUtc,
        scheduledAt: dto.scheduledAtUtc ?? undefined,
        tipoEntrega: TIPO_FROM_API[dto.submissionType] ?? "sin-entrega",
        entregaOtra: dto.submissionOtherDescription ?? undefined,
        asignadaA: AUDIENCIA_FROM_API[dto.assignedTo] ?? "todos",
        estudiantesIds: dto.assignedTo === "specificStudents" ? dto.studentIds : undefined,
        valoracionId: dto.gradebookNodeId ?? undefined,
        paletteId: dto.paletteId ?? undefined,
        creadoPorNombre: dto.createdByName,
        adjuntos: dto.attachments.map((a) => ({ id: a.id, nombre: a.fileName, tamano: a.sizeBytes })),
        permitirTardias: dto.allowLateSubmissions,
        ampliaciones: dto.extensions.map((e) => ({
            id: e.id,
            para: AUDIENCIA_FROM_API[e.appliesTo] ?? "todos",
            estudiantesIds: e.appliesTo === "specificStudents" ? e.studentIds : undefined,
            hasta: e.newDueAtUtc,
        })),
        estado: dto.status,
        claseId,
        creadoEn: dto.createdAtUtc,
        modificadoEn: dto.lastModifiedAtUtc ?? dto.createdAtUtc,
        creadoPor: "",
        notaMaxima: dto.maxScore ?? undefined,
        editadaEn: dto.editedAtUtc ?? undefined,
        editadaPor: dto.editedByName ?? undefined,
        eliminadaEn: dto.deletedAtUtc ?? undefined,
        purgaEn: dto.purgeAtUtc ?? undefined,
        entregas: dto.submissionsCount,
        destinatarios: dto.targetCount,
        calificadas: dto.gradedCount,
    }
}

const COPY_SKIP_REASON: Record<string, string> = {
    notAllowed: "no la administras",
    classArchived: "la clase está archivada",
    inTrash: "está en la papelera",
    closed: "está cerrada",
    archived: "está archivada",
    quotaExceeded: "no hay espacio",
}

/** Copias que no recibieron el cambio, con el porqué. Vacío si todo llegó. */
export function copyProblems(results: CopyResultDto[]) {
    const problems = results
        // Que una copia no tuviera el archivo borrado no es un problema
        .filter((r) => !r.updated && r.reason !== "noMatchingAttachment")
        .map((r) => `${r.className} (${COPY_SKIP_REASON[r.reason ?? ""] ?? "no se pudo"})`)
    return [...new Set(problems)].join(", ")
}

/** Fecha del servidor en el formato de un campo `datetime-local` (hora local). Vacío si no hay. */
export function toDateTimeInput(iso?: string) {
    if (!iso) return ""
    const d = new Date(iso)
    const pad = (n: number) => String(n).padStart(2, "0")
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/**
 * La misma tarea para otra clase. No viaja nada que sea propio de esta: la planilla, ni las ampliaciones de
 * estudiantes concretos. Solo se copian tareas para todo el curso.
 */
export function toCopyPayload(payload: CreateAssignmentPayload): CreateAssignmentPayload {
    const { academicPeriodPublicId, gradebookParentNodeId, studentIds, aiSuggestionId, ...rest } = payload
    return { ...rest, assignedTo: "allClass", extensions: payload.extensions?.filter((e) => e.appliesTo === "allClass") }
}
