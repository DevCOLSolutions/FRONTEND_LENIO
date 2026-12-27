import type { QualityDocument, QualityDocumentProcess, QualityDocumentVersion, QualityDocumentVersions, QualityProcess, QualityVersionStatus } from "@/types/quality"
import type { RepoNode } from "@/types/RepoNode"
import { mapRepositoryNodeDtoToRepoNode } from "@/types/repository"
import { formatDate } from "./dateFormat"
import { buildQualityTree } from "./quality"

export interface ProcessOption {
    publicId: string
    label: string
}

export interface ProcessOptionGroup {
    label: string
    options: ProcessOption[]
}

const labelOf = (process: Pick<QualityProcess, "name" | "code">) => (process.code ? `${process.code} · ${process.name}` : process.name)

/**
 * Procesos y subprocesos donde se puede guardar, por grupo y en el orden del colegio. Los que el documento ya
 * tiene y se retiraron van al final, para no perderlos al guardar.
 */
export function processOptions(processes: QualityProcess[], current: QualityDocumentProcess[] = []): ProcessOptionGroup[] {
    const groups = buildQualityTree(processes)
        .map((group) => ({
            label: labelOf(group),
            options: group.children.flatMap((process) => [
                { publicId: process.publicId, label: labelOf(process) },
                ...process.children.map((sub) => ({ publicId: sub.publicId, label: `${process.name} / ${labelOf(sub)}` })),
            ]),
        }))
        .filter((group) => group.options.length > 0)
    const known = new Set(groups.flatMap((g) => g.options.map((o) => o.publicId)))
    const retired = current.filter((p) => !known.has(p.publicId)).map((p) => ({ publicId: p.publicId, label: labelOf(p) }))
    return retired.length > 0 ? [...groups, { label: "Retirados", options: retired }] : groups
}

/** Con qué procesos se abre el diálogo. Si el archivo ya estaba en otro, el proceso actual entra como relacionado. */
export function initialPlacement(current: QualityDocumentProcess[], processId?: string): { main: string; related: string[] } {
    const main = current.find((p) => p.isMain)?.publicId ?? processId ?? ""
    const related = current.filter((p) => !p.isMain).map((p) => p.publicId)
    if (processId && processId !== main && !related.includes(processId)) related.push(processId)
    return { main, related }
}

type StatusTone = "success" | "info" | "warning" | "secondary" | "outline"

export const VERSION_STATUS: Record<QualityVersionStatus, { label: string; tone: StatusTone }> = {
    InReview: { label: "En revisión", tone: "info" },
    Returned: { label: "Devuelta", tone: "warning" },
    Current: { label: "Vigente", tone: "success" },
    Replaced: { label: "Obsoleta", tone: "secondary" },
}

/** En qué va un documento. Puede regir una versión mientras se revisa la siguiente. */
export function documentStatuses(document: Pick<QualityDocument, "currentVersion" | "pendingStatus" | "isRetired">): { label: string; tone: StatusTone }[] {
    if (document.isRetired) return [{ label: "Retirado", tone: "secondary" }]
    const statuses: { label: string; tone: StatusTone }[] = []
    if (document.currentVersion !== null) statuses.push({ label: `Versión ${document.currentVersion} vigente`, tone: "success" })
    if (document.pendingStatus) statuses.push(VERSION_STATUS[document.pendingStatus])
    return statuses.length > 0 ? statuses : [{ label: "Borrador", tone: "outline" }]
}

/** Quién ve un documento, cuando no son todos. */
export function accessNote(document: Pick<QualityDocument, "currentVersion" | "isVisibleToMembers" | "isRetired">): string | null {
    if (document.isRetired) return null
    if (!document.isVisibleToMembers) return "Solo la administración y quien ya tenía acceso"
    return document.currentVersion === null ? "Lo verán todos cuando esté vigente" : null
}

/** En un documento retirado ya no rige ninguna versión. */
export const versionBadge = (status: QualityVersionStatus, isRetired: boolean) =>
    isRetired && status === "Current" ? { label: "Última que rigió", tone: "secondary" as const } : VERSION_STATUS[status]

/** Quién decidió sobre una versión y cómo. */
export function decisionNote(version: QualityDocumentVersion): string | null {
    if (!version.decidedBy || !version.decidedAtUtc) return null
    if (version.isDirect) return "Se publicó sin aprobación, según la regla del colegio"
    const note = `${version.status === "Returned" ? "Devolvió" : "Aprobó"}: ${version.decidedBy.name} · ${formatDate(version.decidedAtUtc)}`
    return version.isSelfApproved ? `${note} · La elaboró y aprobó la misma persona` : note
}

/** Lo que dice el botón principal de un documento. */
export function updateLabel({ document, nextOptions }: Pick<QualityDocumentVersions, "document" | "nextOptions">): string {
    if (document.pendingStatus === "Returned") return "Corregir y reenviar"
    if (document.currentVersion !== null) return "Actualizar documento"
    return nextOptions[0]?.needsApproval ? "Pedir aprobación" : "Publicar"
}

export type RemovalWay = "retire" | "remove"

/** Cómo puede salir un documento: retirarlo lo conserva; quitarlo es para el que no debía estar. */
export function removalOptions({ document, canRemove }: Pick<QualityDocumentVersions, "document" | "canRemove">): { value: RemovalWay; title: string; description: string }[] {
    const isApproved = document.currentVersion !== null
    const options: { value: RemovalWay; title: string; description: string }[] = []
    if (isApproved && !document.isRetired) {
        options.push({ value: "retire", title: "Ya no se usa: retirarlo", description: "Los demás dejan de verlo. Conservamos sus versiones y lo puedes restaurar." })
    }
    if (canRemove) {
        options.push({
            value: "remove",
            title: "No debía estar aquí: quitarlo de Quality",
            description: isApproved
                ? "El archivo sigue en el repositorio, solo para la administración y quien ya tenía acceso. Borramos sus versiones anteriores."
                : "El archivo sigue en el repositorio.",
        })
    }
    return options
}

/** El documento como lo entienden las vistas del repositorio: íconos, vista previa y apertura en Lenio Lab. */
export function toRepoNode(document: QualityDocument): RepoNode {
    return mapRepositoryNodeDtoToRepoNode({
        publicId: document.nodeId,
        name: document.name,
        type: document.type,
        parentPublicId: null,
        depth: 0,
        sizeInBytes: document.sizeInBytes,
        childrenCount: 0,
        hasChildren: false,
        createdAtUtc: document.modifiedAtUtc,
        mimeType: document.mimeType,
        extension: document.fileExtension,
        documentTemplateId: document.documentTemplateId,
        isVisibleToAll: document.isVisibleToMembers,
    })
}
