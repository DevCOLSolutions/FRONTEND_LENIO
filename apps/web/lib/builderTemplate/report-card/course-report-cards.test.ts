import { describe, expect, it } from "vitest"
import { issueText, reportCardDataOf, reportCardVariablesOf, type CourseReportCards } from "./course-report-cards"
import { REPORT_CARD_VARIABLES } from "./report-card-variables"

const student = { id: "a1", name: "Ana Mora", document: null, average: 4.1, rank: { position: 1, total: 30 }, areas: [] }
const cards: CourseReportCards = {
    course: "6A", director: null, academicYear: "2027", period: "Periodo 2", previousPeriods: ["Periodo 1", "Nivelación"],
    decimals: 1, scale: [], isDraft: false, issues: [], students: [student], issued: { deliveries: [], cards: [], pending: [] },
}

describe("boletines de un curso", () => {
    it("acorta el nombre de los periodos anteriores solo cuando es un número", () => {
        expect(reportCardDataOf(cards, student).previousPeriods).toEqual(["P1", "Nivelación"])
    })

    it("llena todos los datos automáticos, y deja en blanco los que faltan del estudiante", () => {
        const variables = reportCardVariablesOf(cards, student, null, "31/12/2026")
        expect(REPORT_CARD_VARIABLES.every((v) => v.key in variables)).toBe(true)
        expect(variables).toMatchObject({ estudiante: "Ana Mora", documento: "", director: "", periodo: "Periodo 2", anio: "2027" })
    })

    it("explica qué falta en cada clase", () => {
        expect(issueText({ reason: "PeriodOpen", subject: "Inglés", teacher: "Paula Vera", students: 30 })).toEqual({ title: "Inglés · Paula Vera", detail: "No ha cerrado el periodo." })
        expect(issueText({ reason: "WithoutGrade", subject: "Inglés", teacher: null, students: 1 }).detail).toContain("1 estudiante quedó sin nota")
    })
})
