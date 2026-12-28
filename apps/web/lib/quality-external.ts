import type { QualityExternalDocument, QualityExternalEdition } from "@/types/quality-external"
import { formatDate } from "./dateFormat"
import { reviewState, VERSION_STATUS, type StatusTone } from "./quality-documents"

/** Los mismos estados de una versión, dichos como corresponde a algo que el colegio adopta. */
const EDITION_STATUS = { ...VERSION_STATUS, InReview: { label: "Por adoptar", tone: "info" as StatusTone } }

/** En qué va un documento externo. Puede regir una edición mientras se decide sobre la siguiente. */
export function externalStatuses(document: Pick<QualityExternalDocument, "current" | "pendingStatus" | "isRetired" | "nextReviewOn">): { label: string; tone: StatusTone }[] {
    if (document.isRetired) return [{ label: "Retirado", tone: "secondary" }]
    const statuses: { label: string; tone: StatusTone }[] = []
    if (document.current) statuses.push({ label: "Vigente", tone: "success" })
    if (document.pendingStatus) statuses.push(EDITION_STATUS[document.pendingStatus])
    if (document.current && reviewState(document.nextReviewOn) === "due") statuses.push({ label: "Toca revisarlo", tone: "warning" })
    return statuses
}

export const editionBadge = (status: QualityExternalEdition["status"], isRetired: boolean) =>
    isRetired && status === "Current" ? { label: "Última que usamos", tone: "secondary" as StatusTone } : EDITION_STATUS[status]

/** Quién decidió sobre una edición y cómo. */
export function editionDecision(edition: QualityExternalEdition): string | null {
    if (!edition.decidedBy || !edition.decidedAtUtc) return null
    const isReturned = edition.status === "Returned"
    return [
        `${isReturned ? "Devolvió" : "Adoptó"}: ${edition.decidedBy.name}`,
        formatDate(edition.decidedAtUtc),
        isReturned ? edition.returnReason : edition.approvalNote,
        edition.isSelfApproved && !isReturned && "La propuso y adoptó la misma persona",
    ]
        .filter(Boolean)
        .join(" · ")
}

/** La fecha que sugerimos para volver a revisar: dentro de un año. */
export function inOneYear(now = new Date()): string {
    const date = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate())
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, "0")).join("-")
}

/** El enlace completo. Quien lo copia sin https:// también quiere decir una página web. */
export function normalizeUrl(text: string): string {
    const url = text.trim()
    return !url || /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url}`
}
