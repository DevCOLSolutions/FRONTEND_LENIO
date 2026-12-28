import { describe, expect, it } from "vitest"
import { confirmedGroups, countProcesses, draftFromTemplate, draftProblem, emptyGroup, emptyProcess } from "./quality-setup"

const template = [
    { name: "Misionales", code: "02", processes: [{ name: "Gestión académica", code: "ACA", yearGrouping: "AcademicYear" as const }, { name: "Bienestar", code: "CON", yearGrouping: null }] },
    { name: "Apoyo", code: "03", processes: [{ name: "Tecnología", code: "TEC", yearGrouping: null }] },
]

describe("asistente de Lenio Quality", () => {
    it("acepta la sugerencia tal cual", () => {
        expect(confirmedGroups(draftFromTemplate(template))).toEqual(template)
    })

    it("envía solo lo marcado y con nombre", () => {
        const draft = draftFromTemplate(template)
        draft[0]!.processes[1]!.included = false
        draft[1]!.included = false
        draft[0]!.processes.push(emptyProcess("n1"), { ...emptyProcess("n2"), name: "  Inclusión " })
        draft.push(emptyGroup("g"))
        const groups = confirmedGroups(draft)
        expect(groups.map((g) => g.name)).toEqual(["Misionales"])
        expect(groups[0]!.processes.map((p) => p.name)).toEqual(["Gestión académica", "Inclusión"])
        expect(countProcesses(groups)).toBe(2)
    })

    it("avisa antes de confirmar si hay nombres repetidos o un macroproceso sin nombre", () => {
        const draft = draftFromTemplate(template)
        expect(draftProblem(draft)).toBeNull()
        draft[0]!.processes.push({ ...emptyProcess("n"), name: "bienestar" })
        expect(draftProblem(draft)).toContain("bienestar")
        draft[0]!.processes.pop()
        draft[1]!.name = "misionales"
        expect(draftProblem(draft)).toContain("dos macroprocesos")
        draft[1]!.name = " "
        expect(draftProblem(draft)).toContain("Escribe el nombre")
    })
})
