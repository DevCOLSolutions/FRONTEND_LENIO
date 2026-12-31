import { describe, expect, it } from "vitest"
import type { CourseReportCards, StudentReportCard } from "./course-report-cards"
import { issuedSheet, reportCardRows, versionLabel, type IssuedReportCards, type ReportCardDelivery } from "./issued-report-cards"

const student = (id: string, average: number): StudentReportCard => ({ id, name: id, document: null, average, rank: null, areas: [] })
const header = { course: "6A", director: null, academicYear: "2027", period: "Periodo 1", previousPeriods: [], decimals: 1, scale: [] }
const delivery = (id: string, name: string): ReportCardDelivery => ({
    id, issuedAtUtc: "2020-04-10T15:00:00Z", issuedBy: "Carla Ruiz", header: { ...header, school: { name } }, design: { content: { id }, canvas: {} } as never,
})
const issued: IssuedReportCards = {
    deliveries: [delivery("d2", "Colegio nuevo"), delivery("d1", "Colegio viejo")],
    cards: [
        { id: "c3", deliveryId: "d2", version: 2, student: student("ana", 4) },
        { id: "c1", deliveryId: "d1", version: 1, student: student("ana", 2) },
        { id: "c2", deliveryId: "d1", version: 1, student: student("luis", 3) },
    ],
    pending: ["ana", "eva"],
}
const cards: CourseReportCards = { ...header, isDraft: false, issues: [], students: [student("ana", 5), student("eva", 4)], issued }

describe("boletines oficiales", () => {
    it("junta las versiones de cada estudiante y conserva a quien ya salió del curso", () => {
        const rows = reportCardRows(cards)
        expect(rows.map((r) => [r.student.id, r.versions.map((v) => v.version), r.hasChanged, r.hasLeft])).toEqual([
            ["ana", [2, 1], true, false],
            ["eva", [], false, false],
            ["luis", [1], false, true],
        ])
    })

    it("muestra cada versión con las notas, el diseño y el colegio de ese momento", () => {
        const first = issuedSheet(issued, issued.cards[1]!)
        expect(first).toMatchObject({ student: { average: 2 }, school: { name: "Colegio viejo" }, root: { id: "d1" }, isDraft: false })
        expect(versionLabel(issued, issued.cards[1]!)).toBe("Versión 1 · 10 abr 2020 · Carla Ruiz")
    })
})
