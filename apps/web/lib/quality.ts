import type {
    QualityFieldChange,
    QualityHistoryEntry,
    QualityProcess,
    QualityProcessKind,
    QualityStatus,
    QualityYearGrouping,
} from "@/types/quality"
import { formatDate } from "./dateFormat"

export interface QualityTreeNode extends QualityProcess {
    children: QualityTreeNode[]
}

/** Arma el árbol a partir de la lista. Cada nivel queda en el orden que definió el colegio. */
export function buildQualityTree(processes: QualityProcess[]): QualityTreeNode[] {
    const nodes = new Map(processes.map((p) => [p.publicId, { ...p, children: [] as QualityTreeNode[] }]))
    const roots: QualityTreeNode[] = []
    for (const node of nodes.values()) {
        const parent = node.parentPublicId ? nodes.get(node.parentPublicId) : undefined
        if (parent) parent.children.push(node)
        else roots.push(node)
    }
    const sort = (list: QualityTreeNode[]) => {
        list.sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "es"))
        list.forEach((n) => sort(n.children))
    }
    sort(roots)
    return roots
}

export const PROCESS_KIND_LABEL: Record<QualityProcessKind, string> = {
    Group: "Macroproceso",
    Process: "Proceso",
    Subprocess: "Subproceso",
}

export const YEAR_GROUPING_LABEL: Record<QualityYearGrouping, string> = {
    AcademicYear: "Año lectivo",
    CalendarYear: "Año calendario",
}

/** Cómo lo guarda el historial del colegio cuando no hay un año para todos. */
const yearGroupingText = (value: string) => (value === "PerProcess" ? "Se elige en cada proceso" : (YEAR_GROUPING_LABEL[value as QualityYearGrouping] ?? value))

/** Lo que se crea dentro de cada nivel. Un subproceso no contiene nada más. */
export function childKind(parent: QualityProcessKind | null): QualityProcessKind | null {
    if (parent === null) return "Group"
    if (parent === "Group") return "Process"
    return parent === "Process" ? "Subprocess" : null
}

export type QualityEntry = "setup" | "manage" | "member" | "none"

/** Qué abre cada persona: el asistente, el panel de control, la vista de consulta o nada todavía. */
export function qualityEntry(status?: QualityStatus): QualityEntry {
    if (!status?.isAvailable) return "none"
    if (status.status === "NotActivated") return status.canActivate ? "setup" : "none"
    if (status.canManage) return "manage"
    return status.canOpen ? "member" : "none"
}

/** Quality aparece en el menú de apps cuando ya se activó y la persona tiene algo que ver. */
export function showsQualityInMenu(status?: QualityStatus): boolean {
    const entry = qualityEntry(status)
    return entry === "manage" || entry === "member"
}

export const CAPACITY_LABEL: Record<QualityHistoryEntry["actorCapacity"], string> = {
    Owner: "Propietario",
    Administrator: "Administrador",
    QualityAdministrator: "Administrador de calidad",
    ProcessApprover: "Aprobador del proceso",
    DocumentResponsible: "Responsable del documento",
    ProcessResponsible: "Responsable del proceso",
    RecordContributor: "Autorizado a subir registros",
}

const ACTION_VERB = { Created: "Creó", Updated: "Cambió", Retired: "Retiró", Restored: "Restauró" } as const

const DOCUMENT_VERB = { Created: "Guardó el documento", Updated: "Cambió el documento", Retired: "Quitó de Quality el documento", Restored: "Restauró el documento", Submitted: "Pidió aprobar el documento", Approved: "Aprobó el documento", Returned: "Devolvió el documento", Withdrawn: "Retiró el documento", Published: "Publicó el documento", Reviewed: "Revisó el documento" } as const

const EXTERNAL_VERB = { Created: "Registró el documento externo", Updated: "Cambió los datos de", Submitted: "Propuso una edición de", Approved: "Adoptó", Returned: "Devolvió una edición de", Reviewed: "Comprobó que sigue vigente", Withdrawn: "Retiró", Restored: "Restauró" } as const

const RECORD_VERB = { Created: "Agregó", Updated: "Cambió quién ve", Voided: "Anuló" } as const

const FIELD_LABEL: Record<string, string> = {
    name: "Nombre",
    code: "Código",
    objective: "Objetivo",
    scope: "Alcance",
    inputs: "Entradas",
    activities: "Actividades",
    outputs: "Salidas",
    resources: "Recursos",
    requirements: "Requisitos",
    issuer: "Quién lo publica",
    isCopyrighted: "Tiene derechos de autor",
    copyLocation: "Dónde está la copia",
    responsibleUserId: "Responsable",
    approverUserId: "Quién aprueba",
    nextReviewOn: "Próxima revisión",
    qualityReviewsFirst: "Revisión de calidad antes de aprobar",
    yearGrouping: "Agrupación por año",
    visibleToMembers: "Quién lo ve",
    containsStudentData: "Datos de estudiantes",
    isReserved: "Reservado",
    visibleToAll: "Todo el colegio",
    mainProcess: "Proceso principal",
    startVersion: "Versión con la que empieza",
    versionLevels: "Números de la versión",
    newNeedsApproval: "Primera versión",
    MajorMeaning: "Qué es un cambio mayor",
    MajorNeedsApproval: "Cambio mayor",
    MinorMeaning: "Qué es un cambio menor",
    MinorNeedsApproval: "Cambio menor",
    PatchMeaning: "Qué es una corrección",
    PatchNeedsApproval: "Corrección",
}

const YES_NO = new Set(["qualityReviewsFirst", "isCopyrighted", "containsStudentData", "isReserved", "visibleToAll"])

/** Listas de personas: cada cambio dice quién entró o salió. */
const PEOPLE_LABEL: Record<string, string> = { recordViewer: "también lo ve", recordContributor: "puede subir registros" }

/** Nombre de una persona o de un proceso, por su identificador. */
type NameOf = (id: string) => string | undefined
const personName = (userId: string | null | undefined, nameOf: NameOf) =>
    userId ? (nameOf(userId) ?? "Una persona que ya no está en el espacio") : "Sin asignar"

const editionSuffix = (entry: QualityHistoryEntry) => {
    const edition = entry.changes.find((c) => c.field === "edition")?.after
    return edition ? `: ${edition}` : ""
}

const versionSuffix = (entry: QualityHistoryEntry) => {
    const version = entry.changes.find((c) => c.field === "version")?.after
    return version ? `, versión ${version}` : ""
}

/** Qué pasó, en una frase corta. */
export function historyTitle(entry: QualityHistoryEntry, nameOf: NameOf): string {
    switch (entry.action) {
        case "Activated":
            return "Activó Lenio Quality"
        case "Paused":
            return "Pausó Lenio Quality"
        case "Assigned":
        case "Unassigned": {
            const change = entry.changes.find((c) => c.field === "userId")
            const who = personName(change?.after ?? change?.before, nameOf)
            return entry.action === "Assigned" ? `Nombró administrador de calidad: ${who}` : `Quitó el cargo de administrador de calidad: ${who}`
        }
        default:
            if (entry.target === "QualityYearRule") return "Cambió el año de los registros"
            if (entry.target === "QualityVersionRule") return "Cambió la regla de versiones"
            if (entry.target === "QualityDocument") return `${DOCUMENT_VERB[entry.action as keyof typeof DOCUMENT_VERB]} «${entry.targetName ?? "un documento"}»${versionSuffix(entry)}`
            if (entry.target === "QualityExternalDocument") return `${EXTERNAL_VERB[entry.action as keyof typeof EXTERNAL_VERB]} «${entry.targetName ?? "un documento externo"}»${editionSuffix(entry)}`
            if (entry.target === "QualityRecord") return `${RECORD_VERB[entry.action as keyof typeof RECORD_VERB]} ${entry.targetName ? `el registro «${entry.targetName}»` : "un registro reservado"}`
            return `${ACTION_VERB[entry.action as keyof typeof ACTION_VERB]} «${entry.targetName ?? "un proceso"}»`
    }
}

/** Qué datos cambiaron, solo cuando se modificó un proceso, un documento o un registro. */
export function historyDetails(entry: QualityHistoryEntry, nameOf: NameOf, processName: NameOf = () => undefined): { label: string; before: string; after: string }[] {
    if (entry.action !== "Updated") return []
    const show = (field: string, value: QualityFieldChange["before"]) => {
        if (field === "responsibleUserId" || field === "approverUserId") return personName(value, nameOf)
        if (field === "visibleToMembers") return value === "True" ? "Todos los miembros" : entry.target === "QualityDocument" ? "Quien ya tenía acceso" : "Solo la administración"
        if (!value) return "Vacío"
        if (field.endsWith("NeedsApproval")) return value === "True" ? "Con aprobación" : "Directo"
        if (YES_NO.has(field)) return value === "True" ? "Sí" : "No"
        if (field === "nextReviewOn") return formatDate(value)
        if (field === "mainProcess") return processName(value) ?? "Un proceso"
        return field === "yearGrouping" ? yearGroupingText(value) : value
    }
    return entry.changes.map((c) => {
        const id = c.after ?? c.before ?? ""
        const listed = c.field === "relatedProcess" ? `Relacionado con ${processName(id) ?? "un proceso"}` : PEOPLE_LABEL[c.field] && `${nameOf(id) ?? "Alguien que ya no está en el espacio"} ${PEOPLE_LABEL[c.field]}`
        return listed
            ? { label: listed, before: c.before ? "Sí" : "No", after: c.after ? "Sí" : "No" }
            : { label: FIELD_LABEL[c.field] ?? c.field, before: show(c.field, c.before), after: show(c.field, c.after) }
    })
}
