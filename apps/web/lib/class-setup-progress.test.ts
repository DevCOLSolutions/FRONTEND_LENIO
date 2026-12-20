import { describe, expect, it } from "vitest"
import { buildSetupSteps, nextSetupStep, setupMessage, type SetupInput } from "./class-setup-progress"

const empty: SetupInput = {
    periodsCount: 0,
    periodsWithDatesCount: 0,
    levelsCount: 0,
    studentsCount: 0,
    periodsWithPlanilla: 0,
    periodsWithSchedule: 0,
    periodsWithDescriptors: 0,
    resourcesCount: 0,
    tasksCount: 0,
}
const get = (i: SetupInput, id: string) => buildSetupSteps(i).find((s) => s.id === id)!

describe("buildSetupSteps", () => {
    it("clase vacía: nada listo y primero lo esencial", () => {
        const steps = buildSetupSteps(empty)
        expect(steps.every((s) => !s.done)).toBe(true)
        expect(nextSetupStep(steps)?.id).toBe("periods")
    })
    it("periodos listos solo si todos tienen fechas", () => {
        expect(get({ ...empty, periodsCount: 2, periodsWithDatesCount: 1 }, "periods").done).toBe(false)
        expect(get({ ...empty, periodsCount: 1, periodsWithDatesCount: 1 }, "periods").done).toBe(true)
    })
    it("planilla, horario y descriptores: basta con un periodo", () => {
        const periods = { periodsCount: 2, periodsWithDatesCount: 2 }
        for (const [id, key] of [
            ["planilla", "periodsWithPlanilla"],
            ["schedule", "periodsWithSchedule"],
            ["descriptors", "periodsWithDescriptors"],
        ] as const) {
            expect(get({ ...empty, ...periods, [key]: 0 }, id).done).toBe(false)
            expect(get({ ...empty, ...periods, [key]: 1 }, id).done).toBe(true)
            const waiting = get({ ...empty, ...periods, [key]: null }, id)
            expect(waiting.loading).toBe(true)
            expect(waiting.done).toBe(false)
        }
        expect(nextSetupStep([get({ ...empty, ...periods, periodsWithSchedule: null }, "schedule")])).toBeUndefined()
    })
    it("la escala usa coma decimal", () => {
        const s = get({ ...empty, levelsCount: 4, minGrade: 1, maxGrade: 5, passingGrade: 3.5, decimalPlaces: 1 }, "scale")
        expect(s.done).toBe(true)
        expect(s.text).toBe("1,0 a 5,0 · aprueba con 3,5")
    })
})

describe("setupMessage", () => {
    it("cambia según el avance", () => {
        expect(setupMessage(8, 8)).toContain("Todo listo")
        expect(setupMessage(7, 8)).toContain("último")
    })
})
