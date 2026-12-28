import type { QualityDocument } from "@/types/quality"
import type { QualityRecord, QualityRecordDetails, QualityRecordSharing, QualityRecordSummary, QualityRecordYear } from "@/types/quality-records"

/** Las tres formas de abrir un registro. */
export type RecordAudience = "chosen" | "all" | "reserved"

export const PRIVATE_SHARING: QualityRecordSharing = { containsStudentData: false, isReserved: false, visibleToAll: false, viewerUserIds: [] }

export const audienceOf = (sharing: Pick<QualityRecordSharing, "isReserved" | "visibleToAll">): RecordAudience =>
    sharing.isReserved ? "reserved" : sharing.visibleToAll ? "all" : "chosen"

export function withAudience(sharing: QualityRecordSharing, audience: RecordAudience): QualityRecordSharing {
    return {
        ...sharing,
        isReserved: audience === "reserved",
        visibleToAll: audience === "all",
        viewerUserIds: audience === "all" ? [] : sharing.viewerUserIds,
    }
}

/** Con datos de estudiantes nunca queda abierto a todo el colegio. */
export const withStudentData = (sharing: QualityRecordSharing, containsStudentData: boolean): QualityRecordSharing => ({
    ...sharing,
    containsStudentData,
    visibleToAll: sharing.visibleToAll && !containsStudentData,
})

/** Quién lo ve, en pocas palabras. Vacío para quien no puede cambiarlo y en los anulados, que solo ven los responsables. */
export function recordAudienceNote(record: Pick<QualityRecord, "visibleToAll" | "viewerCount" | "voided">): string | null {
    if (record.viewerCount === null || record.voided) return null
    if (record.visibleToAll) return "Lo ve todo el colegio"
    if (record.viewerCount === 0) return "Solo los responsables"
    return record.viewerCount === 1 ? "Los responsables y 1 persona más" : `Los responsables y ${record.viewerCount} personas más`
}

export interface RecordYearChoice {
    /** El año lectivo que corresponde. Vacío si hay que preguntarlo o si el proceso agrupa por año calendario. */
    academicYear: QualityRecordYear | null
    isClosed: boolean
    /** El año cerró y la persona no puede agregarle registros. */
    isBlocked: boolean
}

/** A qué año va un registro de esa fecha: el que eligió la persona o, si no, el único que la contiene. */
export function recordYear(summary: QualityRecordSummary, occurredOn: string, chosenKey: string | null): RecordYearChoice {
    if (summary.yearGrouping === "CalendarYear") {
        const isClosed = Boolean(occurredOn) && occurredOn.slice(0, 4) < summary.today.slice(0, 4)
        return { academicYear: null, isClosed, isBlocked: isClosed && !summary.canAddToClosedYears }
    }
    const matches = summary.years.filter((y) => y.startsOn && y.endsOn && y.startsOn <= occurredOn && occurredOn <= y.endsOn)
    const academicYear = summary.years.find((y) => y.key === chosenKey) ?? (matches.length === 1 ? matches[0]! : null)
    const isClosed = academicYear?.isClosed ?? false
    return { academicYear, isClosed, isBlocked: isClosed && !summary.canAddToClosedYears }
}

export const newRecordDetails = (summary: Pick<QualityRecordSummary, "today">): QualityRecordDetails => ({
    name: "", type: "", occurredOn: summary.today, period: "", academicYearId: null, reason: "", sharing: PRIVATE_SHARING,
})

/** Con el año que corresponde a la fecha, y el motivo solo si llega tarde. */
export const detailsToSend = (details: QualityRecordDetails, year: RecordYearChoice): QualityRecordDetails => ({
    name: details.name.trim(),
    type: details.type.trim(),
    occurredOn: details.occurredOn,
    period: details.period.trim(),
    academicYearId: year.academicYear?.key ?? null,
    reason: year.isClosed ? details.reason.trim() : "",
    sharing: details.sharing,
})

/** El año donde queda, para mostrarlo al guardar. */
export const recordYearKey = (details: Pick<QualityRecordDetails, "occurredOn">, year: RecordYearChoice): string =>
    year.academicYear?.key ?? details.occurredOn.slice(0, 4)

/** Los documentos vigentes de un proceso con los que se pudo hacer un registro. */
export const sourceDocuments = (documents: QualityDocument[], processId: string): QualityDocument[] =>
    documents.filter((d) => d.currentVersion !== null && !d.isRetired && d.processes.some((p) => p.publicId === processId))

/** «ACT-01 · Acta de reunión, versión 1.0.0». */
export const recordSourceLabel = ({ code, name, version }: NonNullable<QualityRecord["source"]>): string =>
    [[code, name].filter(Boolean).join(" · "), version && `versión ${version}`].filter(Boolean).join(", ")

export const recordCountLabel = (total: number) => (total === 1 ? "1 registro" : `${total} registros`)
