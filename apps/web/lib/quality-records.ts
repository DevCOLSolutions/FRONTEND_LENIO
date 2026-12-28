import type { QualityRecord, QualityRecordSharing, QualityRecordSummary, QualityRecordYear } from "@/types/quality-records"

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
    /** El año escolar que corresponde. Vacío si hay que preguntarlo o si el proceso agrupa por año calendario. */
    academicYear: QualityRecordYear | null
    isClosed: boolean
}

/** A qué año va un registro de esa fecha: el que eligió la persona o, si no, el único que la contiene. */
export function recordYear(summary: QualityRecordSummary, occurredOn: string, chosenKey: string | null): RecordYearChoice {
    if (summary.yearGrouping === "CalendarYear") {
        return { academicYear: null, isClosed: Boolean(occurredOn) && occurredOn.slice(0, 4) < summary.today.slice(0, 4) }
    }
    const matches = summary.years.filter((y) => y.startsOn && y.endsOn && y.startsOn <= occurredOn && occurredOn <= y.endsOn)
    const academicYear = summary.years.find((y) => y.key === chosenKey) ?? (matches.length === 1 ? matches[0]! : null)
    return { academicYear, isClosed: academicYear?.isClosed ?? false }
}

export const recordCountLabel = (total: number) => (total === 1 ? "1 registro" : `${total} registros`)
