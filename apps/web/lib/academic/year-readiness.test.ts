import { describe, expect, it } from "vitest"
import { pendingMenuItems, pendingText, readinessTasks, type ReadinessTopic, type YearReadiness } from "./year-readiness"

const readiness = (...items: [ReadinessTopic, number, number][]): YearReadiness => ({
    canStart: true,
    otherActiveYear: null,
    items: items.map(([topic, pending, total]) => ({ topic, pending, total })),
})

describe("readinessTasks", () => {
    it("pone primero lo que falta y dice cuánto", () => {
        const tasks = readinessTasks(readiness(["Periods", 0, 4], ["ClassTeachers", 5, 80], ["CourseDirectors", 1, 8]))
        expect(tasks.map((t) => t.title)).toEqual(["5 de 80 clases sin docente", "1 de 8 cursos sin director", "4 periodos definidos"])
        expect(pendingText(tasks)).toBe("Faltan 2 cosas por completar.")
    })

    it("no muestra lo que todavía no aplica", () => {
        const tasks = readinessTasks(readiness(["Classes", 12, 12], ["ClassTeachers", 0, 0], ["TeacherInvitations", 0, 0]))
        expect(tasks.map((t) => [t.title, t.isRequired])).toEqual([["Faltan 12 clases por crear", true]])
    })

    it("no obliga a crear todas las clases para iniciar", () => {
        expect(readinessTasks(readiness(["Classes", 1, 80]))[0]).toMatchObject({ title: "Falta 1 clase por crear", isRequired: false })
        expect(readinessTasks(readiness(["Classes", 1, 0]))[0]).toMatchObject({ isRequired: true, isDone: false })
    })

    it("dice cuando todo está listo", () => {
        expect(pendingText(readinessTasks(readiness(["Periods", 0, 4])))).toBe("Todo está listo para iniciarlo.")
    })
})

describe("pendingMenuItems", () => {
    it("marca una sola vez cada enlace con algo pendiente", () => {
        expect(pendingMenuItems(readiness(["Classes", 1, 5], ["ClassTeachers", 2, 5], ["Timetable", 0, 5], ["Periods", 1, 0]))).toEqual({ workload: true })
        expect(pendingMenuItems(undefined)).toEqual({})
    })
})
