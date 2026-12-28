import { describe, expect, it } from "vitest"
import type { QualityRecordSummary, QualityRecordYear } from "@/types/quality-records"
import { audienceOf, detailsToSend, newRecordDetails, PRIVATE_SHARING, recordAudienceNote, recordSourceLabel, recordYear, recordYearKey, sourceDocuments, withAudience, withStudentData } from "./quality-records"
import type { QualityDocument } from "@/types/quality"

const year = (key: string, startsOn: string, endsOn: string, isClosed = false): QualityRecordYear => ({ key, name: key, startsOn, endsOn, isClosed, count: 0 })
const summary = (yearGrouping: QualityRecordSummary["yearGrouping"], years: QualityRecordYear[] = []) => ({ yearGrouping, years, today: "2026-12-28" }) as QualityRecordSummary

describe("registros de Quality", () => {
    it("con datos de estudiantes deja de estar abierto a todos", () => {
        const all = withAudience({ ...PRIVATE_SHARING, viewerUserIds: ["u1"] }, "all")
        expect(all).toMatchObject({ visibleToAll: true, viewerUserIds: [] })
        expect(audienceOf(withStudentData(all, true))).toBe("chosen")
        expect(audienceOf(withStudentData(withAudience(PRIVATE_SHARING, "reserved"), true))).toBe("reserved")
    })

    it("dice quién lo ve solo a quien puede cambiarlo", () => {
        const record = { visibleToAll: false, voided: null }
        expect(recordAudienceNote({ ...record, viewerCount: null })).toBeNull()
        expect(recordAudienceNote({ visibleToAll: true, viewerCount: 0, voided: { by: { userId: "u1", name: "Ana", isMember: true }, atUtc: "", reason: "" } })).toBeNull()
        expect(recordAudienceNote({ ...record, viewerCount: 0 })).toBe("Solo los responsables")
        expect(recordAudienceNote({ ...record, viewerCount: 1 })).toBe("Los responsables y 1 persona más")
    })

    it("un año calendario se cierra cuando termina", () => {
        expect(recordYear(summary("CalendarYear"), "2026-01-01", null).isClosed).toBe(false)
        expect(recordYear(summary("CalendarYear"), "2025-12-31", null).isClosed).toBe(true)
        expect(recordYear(summary("CalendarYear"), "", null).isClosed).toBe(false)
    })

    it("el año lectivo sale de la fecha, y se pregunta si hay duda", () => {
        const years = [year("b", "2026-06-01", "2027-06-01"), year("a", "2026-01-01", "2026-11-30", true)]
        expect(recordYear(summary("AcademicYear", years), "2026-02-01", null)).toMatchObject({ academicYear: { key: "a" }, isClosed: true })
        expect(recordYear(summary("AcademicYear", years), "2026-07-01", null).academicYear).toBeNull()
        expect(recordYear(summary("AcademicYear", years), "2026-07-01", "b").academicYear?.key).toBe("b")
        expect(recordYear(summary("AcademicYear", years), "2020-07-01", null).academicYear).toBeNull()
    })
})

describe("guardar un registro", () => {
    it("envía el año de la fecha y el motivo solo si el año cerró", () => {
        const years = [year("a", "2025-01-15", "2025-11-30", true), year("b", "2026-01-15", "2026-12-30")]
        const academic = summary("AcademicYear", years)
        const late = { ...newRecordDetails(academic), name: " Acta ", occurredOn: "2025-03-01", reason: " Faltaba " }
        const open = { ...late, occurredOn: "2026-03-01" }
        expect(detailsToSend(late, recordYear(academic, late.occurredOn, null))).toMatchObject({ name: "Acta", academicYearId: "a", reason: "Faltaba" })
        expect(detailsToSend(open, recordYear(academic, open.occurredOn, null))).toMatchObject({ academicYearId: "b", reason: "" })
        expect(recordYearKey(open, recordYear(academic, open.occurredOn, null))).toBe("b")
        expect(recordYearKey(open, recordYear(summary("CalendarYear"), open.occurredOn, null))).toBe("2026")
    })

    it("en un año cerrado bloquea a quien no administra", () => {
        expect(recordYear(summary("CalendarYear"), "2025-05-01", null).isBlocked).toBe(true)
        expect(recordYear({ ...summary("CalendarYear"), canAddToClosedYears: true }, "2025-05-01", null).isBlocked).toBe(false)
    })
})

describe("de qué documento sale", () => {
    const document = (nodeId: string, processId: string, part: Partial<QualityDocument> = {}) =>
        ({ nodeId, currentVersion: "1.0.0", isRetired: false, processes: [{ publicId: processId }], ...part }) as QualityDocument

    it("ofrece solo los vigentes de ese proceso", () => {
        const documents = [document("a", "p"), document("b", "otro"), document("c", "p", { currentVersion: null }), document("d", "p", { isRetired: true })]
        expect(sourceDocuments(documents, "p").map((d) => d.nodeId)).toEqual(["a"])
    })

    it("dice el documento y la versión, si la sabemos", () => {
        expect(recordSourceLabel({ nodeId: null, code: "ACT-01", name: "Acta", version: "1.0.0" })).toBe("ACT-01 · Acta, versión 1.0.0")
        expect(recordSourceLabel({ nodeId: null, code: null, name: "Acta", version: null })).toBe("Acta")
    })
})
