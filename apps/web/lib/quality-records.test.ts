import { describe, expect, it } from "vitest"
import type { QualityRecordSummary, QualityRecordYear } from "@/types/quality-records"
import { audienceOf, PRIVATE_SHARING, recordAudienceNote, recordYear, withAudience, withStudentData } from "./quality-records"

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

    it("el año escolar sale de la fecha, y se pregunta si hay duda", () => {
        const years = [year("b", "2026-06-01", "2027-06-01"), year("a", "2026-01-01", "2026-11-30", true)]
        expect(recordYear(summary("AcademicYear", years), "2026-02-01", null)).toMatchObject({ academicYear: { key: "a" }, isClosed: true })
        expect(recordYear(summary("AcademicYear", years), "2026-07-01", null).academicYear).toBeNull()
        expect(recordYear(summary("AcademicYear", years), "2026-07-01", "b").academicYear?.key).toBe("b")
        expect(recordYear(summary("AcademicYear", years), "2020-07-01", null).academicYear).toBeNull()
    })
})
