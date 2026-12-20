import { describe, expect, it } from "vitest"
import { buildSetupSteps, nextSetupStep, setupMessage, type SetupInput } from "./class-setup-progress"

const empty: SetupInput = {
    periods: [], levelsCount: 0, studentsCount: 0, periodsWithPlanilla: 0,
    periodsWithSchedule: 0, periodsWithDescriptors: 0, resourcesCount: 0, tasksCount: 0,
}
const get = (i: SetupInput, id: string) => buildSetupSteps(i).find((s) => s.id === id)!

describe("buildSetupSteps", () => {
    it("clase vacía: nada listo y primero lo esencial", () => {
        const steps = buildSetupSteps(empty)
        expect(steps.every((s) => !s.done)).toBe(true)
        expect(nextSetupStep(steps)?.id).toBe("periods")
    })
    it("periodos listos solo si todos tienen fechas", () => {
        const p = [{ startDate: "2026-02-01", endDate: "2026-04-01" }, { startDate: null, endDate: null }]
        expect(get({ ...empty, periods: p }, "periods").done).toBe(false)
        expect(get({ ...empty, periods: [p[0]!] }, "periods").done).toBe(true)
    })
    it("la planilla cuenta periodos con estructura y espera mientras consulta", () => {
        const periods = [{ startDate: "a", endDate: "b" }, { startDate: "a", endDate: "b" }]
        expect(get({ ...empty, periods, periodsWithPlanilla: 0 }, "planilla").done).toBe(false)
        expect(get({ ...empty, periods, periodsWithPlanilla: 1 }, "planilla").text).toBe("Planilla en 1 de 2 periodos")
        expect(get({ ...empty, periods, periodsWithPlanilla: 2 }, "planilla").done).toBe(true)
        expect(get({ ...empty, periods, periodsWithPlanilla: null }, "planilla").loading).toBe(true)
        expect(get({ ...empty, periodsWithPlanilla: 0 }, "planilla").done).toBe(false)
    })
    it("horario y descriptores cuentan periodos y esperan mientras consultan", () => {
        const periods = [{ startDate: "a", endDate: "b" }, { startDate: "a", endDate: "b" }]
        expect(get({ ...empty, periods, periodsWithSchedule: 1 }, "schedule").text).toBe("Horario en 1 de 2 periodos")
        expect(get({ ...empty, periods, periodsWithDescriptors: 2 }, "descriptors").done).toBe(true)
        const s = get({ ...empty, periods, periodsWithSchedule: null }, "schedule")
        expect(s.loading).toBe(true)
        expect(nextSetupStep([s])).toBeUndefined()
    })
    it("la escala usa coma decimal", () => {
        const s = get({ ...empty, levelsCount: 4, minGrade: 1, maxGrade: 5, passingGrade: 3.5 }, "scale")
        expect(s.done).toBe(true)
        expect(s.text).toBe("1 a 5 · aprueba con 3,5")
    })
})

describe("setupMessage", () => {
    it("cambia según el avance", () => {
        expect(setupMessage(8, 8)).toContain("Todo listo")
        expect(setupMessage(7, 8)).toContain("último")
    })
})
