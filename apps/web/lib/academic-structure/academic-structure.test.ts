import { beforeEach, describe, expect, it, vi } from "vitest"
import type { AcademicStructure } from "@/types/academic-structure"
import { applyTemplate, courseName, coursesProblem, nextCourseName, withMissingGrades } from "./courses"
import { classesCount, clearDraft, firstBrokenStep, goToStep, loadDraft, newDraft, saveDraft, toPayload } from "./draft"
import { addArea, addGrade, addSubject, chosenGrades, chosenLevels, confirmedAreas, levelSummary, missingBasicAreas, nameKey, planProblem } from "./plan"
import { DEFAULT_SCALE, confirmedScale, scaleProblem } from "./scale"
import { defaultStartYear, newYear, splitPeriods, yearProblem } from "./year"

const structure: AcademicStructure = {
    isSetUp: false,
    years: [],
    grades: [
        { name: "Jardín", shortCode: "JARD", stage: "EarlyChildhood", number: 0, isExisting: false },
        { name: "6° Sexto", shortCode: "6°", stage: "Secondary", number: 6, isExisting: false },
        { name: "8° Octavo", shortCode: "8°", stage: "Secondary", number: 8, isExisting: false },
        { name: "10° Décimo", shortCode: "10°", stage: "HighSchool", number: 10, isExisting: false },
    ],
    areas: [
        {
            name: "Dimensión Corporal",
            code: "DCOR",
            isBasic: true,
            stages: ["EarlyChildhood"],
            subjects: [{ name: "Dimensión Corporal", code: null, suggested: [0], offeredIn: ["EarlyChildhood"] }],
        },
        {
            name: "Matemáticas",
            code: "MAT",
            isBasic: true,
            stages: ["Primary", "Secondary", "HighSchool"],
            subjects: [
                { name: "Matemáticas", code: "MATE", suggested: [1, 2, 3, 4, 5, 6, 7], offeredIn: ["Primary", "Secondary", "HighSchool"] },
                { name: "Álgebra", code: "ALGE", suggested: [8, 9], offeredIn: ["Secondary"] },
                { name: "Trigonometría", code: "TRIG", suggested: [10], offeredIn: ["HighSchool"] },
            ],
        },
        {
            name: "Filosofía",
            code: "FIL",
            isBasic: true,
            stages: ["HighSchool"],
            subjects: [{ name: "Filosofía", code: "FILO", suggested: [10, 11], offeredIn: ["HighSchool"] }],
        },
    ],
}
const today = new Date(2026, 11, 28)
const draftWith = (...names: string[]) => {
    const draft = newDraft(structure, today)
    return { ...draft, grades: draft.grades.map((g) => ({ ...g, included: names.includes(g.name) })) }
}

describe("año lectivo y periodos", () => {
    it("reparte semanas completas y los pesos suman 100", () => {
        for (const count of [1, 2, 3, 4, 6]) {
            const year = newYear(2027, "A", count)
            expect(year.periods).toHaveLength(count)
            expect(yearProblem(year)).toBeNull()
        }
        expect(newYear(2026, "B", 4).name).toBe("2026-2027")
    })

    it("cada periodo cierra en viernes y el siguiente abre en lunes", () => {
        const [first, second] = splitPeriods("2027-01-18", "2027-11-26", 4)
        expect(new Date(`${first!.endDate}T00:00:00Z`).getUTCDay()).toBe(5)
        expect(new Date(`${second!.startDate}T00:00:00Z`).getUTCDay()).toBe(1)
    })

    it("explica qué corregir", () => {
        const year = newYear(2027, "A", 2)
        const change = (i: number, patch: object) => ({ ...year, periods: year.periods.map((p, n) => (n === i ? { ...p, ...patch } : p)) })
        expect(yearProblem(change(0, { weight: "40" }))).toBe("Los pesos suman 90 %. Deben sumar 100 %.")
        expect(yearProblem(change(1, { startDate: year.periods[0]!.endDate }))).toContain("se cruza")
        expect(yearProblem(change(1, { endDate: "2028-01-10" }))).toContain("se sale")
    })

    it("en diciembre propone el año siguiente", () => {
        expect(defaultStartYear(today)).toBe(2027)
        expect(defaultStartYear(new Date(2027, 1, 1))).toBe(2027)
    })
})

describe("plan de estudios", () => {
    it("cada nivel recibe solo sus áreas", () => {
        const areasOf = (...names: string[]) => {
            const draft = draftWith(...names)
            return confirmedAreas(draft.areas, draft.grades).map((a) => a.name)
        }
        expect(areasOf("Jardín")).toEqual(["Dimensión Corporal"])
        expect(areasOf("6° Sexto")).toEqual(["Matemáticas"])
        expect(areasOf("10° Décimo")).toEqual(["Matemáticas", "Filosofía"])
    })

    it("un grado propio trae las asignaturas de su nivel", () => {
        const draft = draftWith("6° Sexto")
        const next = addGrade(draft.grades, draft.areas, "HighSchool", "12° Doce")
        const key = next.grades.at(-1)!.key
        expect(confirmedAreas(next.areas, next.grades).find((a) => a.name === "Filosofía")!.subjects[0]!.gradeKeys).toEqual([key])
    })

    it("avisa si falta un área de ley, sin impedir seguir", () => {
        const draft = draftWith("6° Sexto", "10° Décimo")
        const areas = draft.areas.map((a) => (a.name === "Filosofía" ? { ...a, subjects: [] } : a))
        expect(missingBasicAreas(areas, draft.grades)).toEqual([{ area: "Filosofía", grades: ["10° Décimo"] }])
        expect(planProblem(areas, draft.grades)).toBeNull()
    })

    it("cada grado recibe la matemática que le toca", () => {
        const draft = draftWith("6° Sexto", "8° Octavo", "10° Décimo")
        const math = confirmedAreas(draft.areas, draft.grades).find((a) => a.name === "Matemáticas")!
        expect(math.subjects.map((s) => [s.name, s.gradeKeys])).toEqual([
            ["Matemáticas", ["g1"]],
            ["Álgebra", ["g2"]],
            ["Trigonometría", ["g3"]],
        ])
        expect(chosenLevels(draft.grades).map((l) => levelSummary(draft.areas, l.grades))).toEqual(["1 área · 2 asignaturas", "2 áreas · 2 asignaturas"])
    })

    it("un área propia en dos niveles es la misma, y una asignatura repetida solo suma grados", () => {
        const twice = addArea(addArea(draftWith().areas, "Formación católica", "Primary"), "formacion catolica", "Secondary")
        const own = twice.filter((a) => !a.isBasic)
        expect(own).toHaveLength(1)
        expect(own[0]!.stages).toEqual(["Primary", "Secondary"])
        const area = addSubject(addSubject(own[0]!, "Catequesis", ["g1"]), "catequesis", ["g2"])
        expect(area.subjects.map((s) => s.gradeKeys)).toEqual([["g1", "g2"]])
    })

    it("reconoce el mismo nombre escrito distinto", () => {
        expect(nameKey("1° Primero")).toBe(nameKey("primero"))
        expect(nameKey("Pre-jardín")).toBe(nameKey("Prejardín"))
        expect(nameKey("12°")).not.toBe(nameKey("13°"))
    })
})

describe("cursos", () => {
    const [garden, sixth] = newDraft(structure, today).grades

    it("nombra según el estilo del colegio", () => {
        expect([courseName(sixth!, 1, "6A"), courseName(sixth!, 1, "6-A"), courseName(sixth!, 1, "601")]).toEqual(["6B", "6-B", "602"])
        expect([courseName(garden!, 0, "6A"), courseName(garden!, 0, "601")]).toEqual(["Jardín A", "Jardín 1"])
    })

    it("un grado nuevo no cambia los cursos que ya se ajustaron", () => {
        const courses = applyTemplate([sixth!], 2, "6A")
        courses.byGrade[sixth!.key]![1]!.included = false
        const next = withMissingGrades(courses, [garden!, sixth!])
        expect(next.byGrade[sixth!.key]![1]!.included).toBe(false)
        expect(next.byGrade[garden!.key]).toHaveLength(2)
        expect(nextCourseName(sixth!, next.byGrade[sixth!.key]!, "6A")).toBe("6C")
    })

    it("no deja grados sin cursos ni nombres repetidos", () => {
        const courses = applyTemplate([sixth!], 1, "6A")
        expect(coursesProblem(courses, [garden!, sixth!])).toContain("Jardín quedó sin cursos")
        courses.byGrade[sixth!.key]!.push({ name: "6a", included: true })
        expect(coursesProblem(courses, [sixth!])).toContain("dos cursos")
    })
})

describe("escala", () => {
    const withLevel = (i: number, patch: object) => ({
        ...DEFAULT_SCALE,
        performanceLevels: DEFAULT_SCALE.performanceLevels.map((l, n) => (n === i ? { ...l, ...patch } : l)),
    })

    it("acepta la de las clases y explica los errores", () => {
        expect(scaleProblem(DEFAULT_SCALE)).toBeNull()
        expect(scaleProblem(withLevel(1, { maxGrade: 3.5 }))).toContain("huecos")
        expect(scaleProblem(withLevel(1, { maxGrade: 4.2 }))).toContain("cruzan")
        expect(scaleProblem({ ...DEFAULT_SCALE, passingGrade: 1 })).toContain("mayor que la mínima")
    })

    it("envía el rango y los niveles del colegio", () => {
        const scale = confirmedScale(DEFAULT_SCALE)!
        expect(scale.passingGrade).toBe(3)
        expect(scale.performanceLevels.map((l) => [l.name, l.minScore, l.maxScore])).toEqual([
            ["Bajo", 1, 2.9],
            ["Básico", 3, 3.9],
            ["Alto", 4, 4.5],
            ["Superior", 4.6, 5],
        ])
    })
})

describe("borrador", () => {
    const memory = new Map<string, string>()
    beforeEach(() => {
        memory.clear()
        vi.stubGlobal("localStorage", {
            getItem: (k: string) => memory.get(k) ?? null,
            setItem: (k: string, v: string) => memory.set(k, v),
            removeItem: (k: string) => memory.delete(k),
        })
    })

    it("arma lo que se envía solo con lo elegido", () => {
        const draft = goToStep(draftWith("6° Sexto"), 5)
        expect(firstBrokenStep(draft)).toBe(-1)
        const payload = toPayload(draft)
        expect(payload.grades.map((g) => g.name)).toEqual(["6° Sexto"])
        expect(payload.courses.map((c) => c.name)).toEqual(["6A", "6B"])
        expect(payload.year).toMatchObject({ academicYearPublicId: null, name: "2027" })
        expect(chosenGrades(draft.grades)).toHaveLength(1)
        // Matemáticas en 6A y en 6B.
        expect(classesCount(draft)).toBe(2)
    })

    it("se retoma por colegio y se descarta si el año ya no existe", () => {
        const draft = draftWith("Jardín")
        saveDraft("a", draft)
        expect(loadDraft("a", structure)).toEqual(draft)
        expect(loadDraft("b", structure)).toBeNull()
        saveDraft("a", { ...draft, year: { ...draft.year, existingId: "borrado" } })
        expect(loadDraft("a", structure)).toBeNull()
        clearDraft("a")
        expect(memory.size).toBe(0)
    })

    it("se descarta si empezó con un servidor que no enviaba dónde se ofrece cada asignatura", () => {
        const draft = draftWith("Jardín")
        const old = draft.areas.map((a) => ({ ...a, subjects: a.subjects.map((s) => ({ ...s, offeredIn: undefined as never })) }))
        saveDraft("a", { ...draft, areas: old })
        expect(loadDraft("a", structure)).toBeNull()
    })
})
