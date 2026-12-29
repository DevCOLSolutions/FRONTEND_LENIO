import { describe, expect, it } from "vitest"
import type { AreaItem } from "@/types/curriculum"
import { lessonsPerWeek, moveStage, shiftsProblem, suggestedShift, timedBlocks, toDraft, toDto } from "./school-shifts"
import { gradeTotal, hoursChanges, hoursTable, parseHours, savedHours, sharedHours } from "./weekly-hours"

describe("jornada del colegio", () => {
    const shift = suggestedShift(["Primary", "Secondary"])

    it("calcula las horas a partir de la entrada y lo que dura cada bloque", () => {
        const blocks = timedBlocks({ ...shift, start: "07:00" })
        expect(blocks.slice(0, 4).map((b) => `${b.label} ${b.startTime}-${b.endTime}`)).toEqual([
            "1ª hora 07:00-07:55",
            "2ª hora 07:55-08:50",
            "Descanso 08:50-09:20",
            "3ª hora 09:20-10:15",
        ])
        expect(lessonsPerWeek(shift)).toBe(30)
    })

    it("se guarda y se vuelve a abrir igual", () => expect(toDraft(toDto(shift))).toEqual(shift))

    it("un nivel pasa de una jornada a otra", () => {
        const moved = moveStage([shift, { ...shift, name: "Bachillerato", stages: [] }], 1, "Secondary")
        expect(moved.map((s) => s.stages)).toEqual([["Primary"], ["Secondary"]])
        expect(shiftsProblem(moved, ["Primary", "Secondary"])).toBeNull()
    })

    it("avisa lo que falta", () => {
        expect(shiftsProblem([shift], ["Primary", "Secondary", "HighSchool"])).toBe("Falta la jornada de Educación Media.")
        expect(shiftsProblem([{ ...shift, days: [] }], [])).toContain("Elige los días")
        expect(shiftsProblem([{ ...shift, blocks: [{ minutes: 0, isBreak: false }] }], [])).toContain("entre 5 y 240")
        expect(shiftsProblem([{ ...shift, start: "20:00" }], [])).toContain("medianoche")
    })
})

describe("horas por asignatura", () => {
    const subject = (id: string, name: string, academicGradeId: string | null, weeklyHours: number | null = null) => ({ id, name, academicGradeId, weeklyHours })
    const areas = [
        { id: "mat", name: "Matemáticas", subjects: [subject("m6", "Matemáticas", "g6", 5), subject("m7", "Matemáticas", "g7", 4), subject("geo", "Geometría", "g7")] },
        { id: "rel", name: "Religión", subjects: [subject("rel", "Religión", null, 1)] },
        { id: "vacia", name: "Sin asignaturas", subjects: [] },
    ] as unknown as AreaItem[]
    const table = hoursTable(areas, ["g6", "g7"])

    it("junta en una fila la asignatura de cada grado", () => {
        expect(table.map((a) => a.rows.map((r) => r.subjectByGrade))).toEqual([[{ g6: "m6", g7: "m7" }, { g7: "geo" }], [{ g6: "rel", g7: "rel" }]])
    })

    it("suma por grado y encuentra lo que cambió", () => {
        const saved = savedHours(areas)
        expect([gradeTotal(table, saved, "g6"), gradeTotal(table, saved, "g7")]).toEqual([6, 5])
        expect(sharedHours(table[0]!.rows[0]!, saved)).toBeNull()
        expect(hoursChanges(saved, { m6: 5, m7: 5, geo: null })).toEqual([{ subjectId: "m7", weeklyHours: 5 }])
    })

    it("solo acepta horas enteras de 0 a 40", () => {
        expect(["", "5", "3,5x", "99", "0"].map(parseHours)).toEqual([null, 5, 35, 40, 0])
    })
})
