import { describe, expect, it } from "vitest"
import { subjectsToRecover, yearIssueText, yearSummary, type YearArea, type YearSubject } from "./year-closing"

const subject = (name: string, passing: boolean | null, recovery: YearSubject["recovery"] = null): YearSubject => ({ name, teacher: null, score: null, passing, recovery })
const area = (name: string, passing: boolean | null, subjects: YearSubject[] = []): YearArea => ({ name, score: null, level: null, passing, subjects })
const student = (...areas: YearArea[]) => ({ id: "a", name: "Ana", areas })

describe("cierre de año", () => {
    it("resume cómo termina cada estudiante, sin dar por aprobado a quien le faltan definitivas", () => {
        expect(yearSummary(student(area("Arte", true))).text).toBe("Aprobó todas")
        expect(yearSummary(student(area("Arte", true), area("Inglés", null))).text).toBe("Faltan definitivas")
        expect(yearSummary(student(area("Arte", false), area("Inglés", null))).text).toBe("Perdió 1 área")
    })

    it("solo pide recuperar lo que falta en las áreas que perdió", () => {
        const recovery = { originalGrade: 2, score: 2.5, date: "2027-11-20", rule: "UpToPassing" as const }
        const ana = student(area("Humanidades", false, [subject("Lengua", false, recovery), subject("Inglés", false)]), area("Ciencias", true, [subject("Física", false), subject("Química", true)]))
        expect(subjectsToRecover(ana).map((s) => s.name)).toEqual(["Inglés"])
    })

    it("dice qué periodos faltan por cerrar", () => {
        const issue = { reason: "PeriodOpen" as const, subject: "Inglés", teacher: "Paula Vera", students: 30, openPeriods: ["Periodo 3", "Periodo 4"] }
        expect(yearIssueText(issue)).toEqual({ title: "Inglés · Paula Vera", detail: "Le falta cerrar: Periodo 3 y Periodo 4." })
    })
})
