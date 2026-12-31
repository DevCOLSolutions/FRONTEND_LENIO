import { describe, expect, it } from "vitest"
import type { ClassAnnualGradebookResponse } from "@/types/gradebook"
import { mapAnnualGradebook, performanceLevelFor } from "./annual-gradebook"

const levels = [
    { name: "Bajo", minScore: 1, maxScore: 2.9, isPassing: false, colorHex: "#f00" },
    { name: "Básico", minScore: 3, maxScore: 3.9, isPassing: true, colorHex: "#ff0" },
    { name: "Alto", minScore: 4, maxScore: 5, isPassing: true, colorHex: "#0f0" },
]

const response: ClassAnnualGradebookResponse = {
    classId: "c1",
    scaleMin: 1,
    scaleMax: 5,
    passingScore: 3,
    decimalPlaces: 1,
    periods: [
        { id: "p1", name: "Semestre 1", periodNumber: 1, weightPercentage: 50, isClosed: true, schemeId: "sch1" },
        { id: "p2", name: "Semestre 2", periodNumber: 2, weightPercentage: 50, isClosed: false, schemeId: null },
    ],
    students: [
        {
            studentId: "s1",
            firstName: "Ana",
            lastName: "Pérez",
            fullName: "Ana Pérez",
            studentCode: "E1",
            periodGrades: [
                { periodId: "p1", score: 3.5, isPassing: true, gradedWeightPercentage: 100 },
                { periodId: "p2", score: null, isPassing: false, gradedWeightPercentage: 0 },
            ],
            annualScore: 3.5,
            isPassing: true,
            evaluatedWeightPercentage: 50,
        },
        {
            studentId: "s2",
            firstName: "Luis",
            lastName: "Gómez",
            fullName: "Luis Gómez",
            studentCode: null,
            periodGrades: [],
            annualScore: null,
            isPassing: false,
            evaluatedWeightPercentage: 0,
        },
    ],
    periodAverages: { p1: 3.5, p2: null },
    annualClassAverage: 3.5,
    stats: { totalStudents: 2, passingCount: 1, failingCount: 0, passingPercentage: 100 },
}

describe("mapAnnualGradebook", () => {
    const data = mapAnnualGradebook(response, levels)

    it("indexa las notas por periodo con el nombre, peso, cierre y esquema del periodo", () => {
        const grade = data.students[0]!.periodGrades["p1"]!
        expect(grade).toMatchObject({ periodName: "Semestre 1", weightPercentage: 50, isClosed: true, schemeId: "sch1", score: 3.5 })
        expect(data.students[0]!.periodGrades["p2"]!.score).toBeNull()
    })

    it("asigna el nivel de desempeño de la definitiva anual, y ninguno si no hay nota", () => {
        expect(data.students[0]!.performanceLevel?.name).toBe("Básico")
        expect(data.students[1]!.performanceLevel).toBeNull()
    })

    it("conserva promedios, escala y estadísticas que calcula el backend", () => {
        expect(data.annualClassAverage).toBe(3.5)
        expect(data.periodAverages).toEqual({ p1: 3.5, p2: null })
        expect(data.passingScore).toBe(3)
        expect(data.decimalPlaces).toBe(1)
        expect(data.stats.passingPercentage).toBe(100)
    })
})

describe("performanceLevelFor", () => {
    it("devuelve null si la nota no cae en ningún rango", () => {
        expect(performanceLevelFor(2.95, levels)).toBeNull()
        expect(performanceLevelFor(4.2, levels)?.name).toBe("Alto")
    })

    it("ofrece la recuperación final solo cuando cerraron todos los periodos", () => {
        const school = { ...response, recoveryRule: "UpToPassing" as const }
        expect(mapAnnualGradebook(school, levels).finalRecoveryRule).toBeNull()
        expect(mapAnnualGradebook({ ...school, periods: school.periods.map((p) => ({ ...p, isClosed: true })) }, levels).finalRecoveryRule).toBe("UpToPassing")
    })
})
