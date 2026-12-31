import { describe, expect, it } from "vitest"
import type { GradebookCellEntry, GradebookColumn } from "@/types/gradebook"
import {
    computeColumnAverages,
    computePeriodGrade,
    computeStudentSummaries,
    findGradeEntry,
    validScore,
    type DisplayCol,
    type RootGroupTreeItem,
    type SubgroupTreeItem,
} from "./gradebook-calculations"

const student = { id: "s1" }

const node = (id: string, over: Partial<GradebookColumn> = {}): GradebookColumn =>
    ({ id, name: id, type: "Group", localWeightPercentage: 0, globalWeightPercentage: 0, orderIndex: 0, ...over }) as GradebookColumn

const leaf = (id: string, over: Partial<DisplayCol> = {}): DisplayCol => ({
    id,
    name: id,
    index: 0,
    type: "Leaf",
    rootGroupId: "r",
    rootGroupName: "r",
    localWeightPercentage: 0,
    ...over,
})

const grade = (nodeId: string, score: number | null, isExcused = false, studentId = "s1"): GradebookCellEntry =>
    ({ nodeId, studentId, score, isExcused, feedback: null, updatedAtUtc: "" }) as GradebookCellEntry

const gradesOf = (...entries: GradebookCellEntry[]) => new Map(entries.map((e) => [`${e.nodeId}_${e.studentId}`, e]))

const subgroup = (id: string, weight: number | undefined, leaves: DisplayCol[]): SubgroupTreeItem => ({
    subgroup: node(id, { localWeightPercentage: weight as number, globalWeightPercentage: weight as number }),
    leaves,
    summaryCol: leaf(`sum_${id}`, { type: "SubgroupSummary" }),
    colSpan: leaves.length,
})

const rootGroup = (
    id: string,
    weight: number | undefined,
    parts: { subgroups?: SubgroupTreeItem[]; direct?: DisplayCol[] }
): RootGroupTreeItem => {
    const subgroups = parts.subgroups ?? []
    const directLeaves = parts.direct ?? []
    return {
        rootGroup: node(id, { localWeightPercentage: weight as number, globalWeightPercentage: weight as number }),
        subgroups,
        directLeaves,
        allLeaves: [...subgroups.flatMap((s) => s.leaves), ...directLeaves],
        summaryCol: leaf(`sum_${id}`, { type: "ComponentSummary" }),
        totalSpan: 1,
    }
}

describe("validScore", () => {
    it("acepta números, incluido el 0", () => {
        expect(validScore(grade("a", 4.5))).toBe(4.5)
        expect(validScore(grade("a", 0))).toBe(0)
    })
    it("ignora vacías, excusadas y valores no numéricos", () => {
        expect(validScore(undefined)).toBeNull()
        expect(validScore(grade("a", null))).toBeNull()
        expect(validScore(grade("a", 5, true))).toBeNull()
        expect(validScore(grade("a", Number.NaN))).toBeNull()
    })
})

describe("findGradeEntry", () => {
    it("encuentra por id de columna, id alterno de columna e id alterno de estudiante", () => {
        const col = leaf("c1", { originalCol: node("orig") })
        expect(findGradeEntry(gradesOf(grade("c1", 3)), col, student)?.score).toBe(3)
        expect(findGradeEntry(gradesOf(grade("orig", 4)), col, student)?.score).toBe(4)
        expect(findGradeEntry(gradesOf(grade("c1", 5, false, "alt")), col, { id: "s1", studentId: "alt" })?.score).toBe(5)
        expect(findGradeEntry(gradesOf(), col, student)).toBeUndefined()
    })
})

describe("eje con instrumentos", () => {
    it("pondera cada instrumento por su peso (50% + 50%)", () => {
        const tree = [
            rootGroup("eje", 100, {
                subgroups: [
                    subgroup("i1", 50, [leaf("a1", { localWeightPercentage: 100 })]),
                    subgroup("i2", 50, [leaf("a2", { localWeightPercentage: 100 })]),
                ],
            }),
        ]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 2), grade("a2", 4.5)), tree)
        expect(result.get("summary_i1_s1")).toBeCloseTo(1, 10)
        expect(result.get("summary_i2_s1")).toBeCloseTo(2.25, 10) // sin redondear en pasos intermedios
        expect(result.get("summary_eje_s1")).toBeCloseTo(3.25, 10)
    })

    it("dentro de un instrumento, una actividad sin peso se ignora (no se inventa un peso)", () => {
        const tree = [
            rootGroup("eje", 100, {
                subgroups: [subgroup("i1", 100, [leaf("a1"), leaf("a2", { localWeightPercentage: 100 })])],
            }),
        ]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 2), grade("a2", 4)), tree)
        expect(result.get("summary_i1_s1")).toBe(4)
    })

    it("si ninguna actividad del instrumento tiene peso, no hay aporte", () => {
        const tree = [rootGroup("eje", 100, { subgroups: [subgroup("i1", 100, [leaf("a1"), leaf("a2")])] })]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 2), grade("a2", 4)), tree)
        expect(result.get("summary_i1_s1")).toBeNull()
    })

    it("respeta pesos distintos entre actividades del mismo instrumento", () => {
        const tree = [
            rootGroup("eje", 100, {
                subgroups: [subgroup("i1", 100, [leaf("a1", { localWeightPercentage: 25 }), leaf("a2", { localWeightPercentage: 75 })])],
            }),
        ]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 4), grade("a2", 2)), tree)
        expect(result.get("summary_i1_s1")).toBe(2.5)
    })

    it("una actividad excusada o vacía no cuenta y el resto se renormaliza", () => {
        const w = { localWeightPercentage: 100 }
        const tree = [rootGroup("eje", 100, { subgroups: [subgroup("i1", 100, [leaf("a1", w), leaf("a2", w), leaf("a3", w)])] })]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 4), grade("a2", 1, true)), tree)
        expect(result.get("summary_i1_s1")).toBe(4)
    })

    it("un instrumento sin peso no aporta (queda en null)", () => {
        const tree = [
            rootGroup("eje", 100, {
                subgroups: [
                    subgroup("i1", 0, [leaf("a1", { localWeightPercentage: 100 })]),
                    subgroup("i2", 100, [leaf("a2", { localWeightPercentage: 100 })]),
                ],
            }),
        ]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 5), grade("a2", 3)), tree)
        expect(result.get("summary_i1_s1")).toBeNull()
        expect(result.get("summary_eje_s1")).toBe(3)
    })

    it("sin ninguna nota, el eje queda en null", () => {
        const tree = [rootGroup("eje", 100, { subgroups: [subgroup("i1", 100, [leaf("a1", { localWeightPercentage: 100 })])] })]
        const result = computeStudentSummaries(student, gradesOf(), tree)
        expect(result.get("summary_i1_s1")).toBeNull()
        expect(result.get("summary_eje_s1")).toBeNull()
    })

    it("suma actividades directas junto a los instrumentos", () => {
        const tree = [
            rootGroup("eje", 100, {
                subgroups: [subgroup("i1", 50, [leaf("a1", { localWeightPercentage: 100 })])],
                direct: [leaf("d1", { globalWeightPercentage: 50 })],
            }),
        ]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 4), grade("d1", 2)), tree)
        expect(result.get("summary_eje_s1")).toBe(3) // 4*0.5 + 2*0.5
    })
})

describe("eje sin instrumentos", () => {
    it("usa el peso global de cada actividad", () => {
        const tree = [rootGroup("eje", 40, { direct: [leaf("a1", { globalWeightPercentage: 20 }), leaf("a2", { globalWeightPercentage: 20 })] })]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 5), grade("a2", 3)), tree)
        expect(result.get("summary_eje_s1")).toBeCloseTo(1.6, 10) // 5*0.2 + 3*0.2
    })

    it("hereda el peso del eje cuando la actividad no tiene peso global", () => {
        const tree = [rootGroup("eje", 50, { direct: [leaf("a1", { localWeightPercentage: 100 })] })]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 4)), tree)
        expect(result.get("summary_eje_s1")).toBe(2) // 4 * (100 * 50/100)/100
    })

    it("una actividad sin peso no se calcula aunque el eje tenga peso", () => {
        const tree = [rootGroup("eje", 50, { direct: [leaf("a1")] })]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 4)), tree)
        expect(result.get("summary_eje_s1")).toBeNull()
    })

    it("sin peso en el eje ni en la actividad no se calcula", () => {
        const tree = [rootGroup("eje", undefined, { direct: [leaf("a1")] })]
        const result = computeStudentSummaries(student, gradesOf(grade("a1", 5)), tree)
        expect(result.get("summary_eje_s1")).toBeNull()
    })
})

describe("nota definitiva", () => {
    const tree = [
        rootGroup("e1", 50, { direct: [leaf("a1", { globalWeightPercentage: 50 })] }),
        rootGroup("e2", 50, { direct: [leaf("a2", { globalWeightPercentage: 50 })] }),
    ]

    it("con todo calificado, es la suma de los aportes de los ejes", () => {
        const grades = gradesOf(grade("a1", 4), grade("a2", 2))
        const summaries = computeStudentSummaries(student, grades, tree)
        expect(computePeriodGrade(student, grades, tree, 1)).toEqual({ grade: 3, gradedPercentage: 100 })
        expect(summaries.get("summary_e1_s1")! + summaries.get("summary_e2_s1")!).toBe(3)
    })

    it("promedia solo lo calificado: lo que falta o está excusado no cuenta como cero", () => {
        const partial = { grade: 4, gradedPercentage: 50 }
        expect(computePeriodGrade(student, gradesOf(grade("a1", 4)), tree, 1)).toEqual(partial)
        expect(computePeriodGrade(student, gradesOf(grade("a1", 4), grade("a2", null, true)), tree, 1)).toEqual(partial)
    })

    it("dentro de un instrumento incompleto pesa lo calificado, como en el servidor", () => {
        const half = { localWeightPercentage: 50, globalWeightPercentage: 25 }
        const t = [
            rootGroup("e", 100, {
                subgroups: [
                    subgroup("i1", 50, [leaf("a", half), leaf("b", half)]),
                    subgroup("i2", 50, [leaf("c", { localWeightPercentage: 100, globalWeightPercentage: 50 })]),
                ],
            }),
        ]
        // (5*25 + 2*50) / 75 = 3
        expect(computePeriodGrade(student, gradesOf(grade("a", 5), grade("c", 2)), t, 1)).toEqual({ grade: 3, gradedPercentage: 75 })
    })

    it("sin peso del servidor, lo obtiene de los grupos", () => {
        const t = [rootGroup("e", 40, { subgroups: [subgroup("i1", 50, [leaf("a", { localWeightPercentage: 100 })])] })]
        expect(computePeriodGrade(student, gradesOf(grade("a", 4)), t, 1)).toEqual({ grade: 4, gradedPercentage: 20 })
    })

    it("es null si nada tiene nota", () => {
        expect(computePeriodGrade(student, gradesOf(), tree, 1)).toBeNull()
    })

    it("redondea una sola vez, al final", () => {
        // La mitad exacta sube, igual que en el servidor: (3.1 + 3.0) / 2 = 3.05 → 3.1
        const result = computePeriodGrade(student, gradesOf(grade("a1", 3.1), grade("a2", 3)), tree, 1)
        expect(result?.grade).toBe(3.1)
    })

    it("calcula cada estudiante por separado", () => {
        const grades = gradesOf(grade("a1", 5, false, "s1"), grade("a1", 1, false, "s2"))
        expect(computePeriodGrade({ id: "s1" }, grades, tree, 1)?.grade).toBe(5)
        expect(computePeriodGrade({ id: "s2" }, grades, tree, 1)?.grade).toBe(1)
    })
})

describe("computeColumnAverages (pie de tabla)", () => {
    const students = [{ id: "s1" }, { id: "s2" }, { id: "s3" }]
    const a1 = leaf("a1")
    const a2 = leaf("a2")
    const summaryCol = leaf("summary_g1", { type: "ComponentSummary" })
    const empty = leaf("empty", { type: "EmptyGroup" })

    it("promedia las notas de una actividad", () => {
        const grades = gradesOf(grade("a1", 2, false, "s1"), grade("a1", 4, false, "s2"))
        const avg = computeColumnAverages([a1], students, grades, new Map(), 1)
        expect(avg.get("a1")).toBe(3)
    })

    it("ignora notas vacías y excusadas, y a quien no tiene nota", () => {
        const grades = gradesOf(
            grade("a1", 5, false, "s1"),
            grade("a1", null, false, "s2"),
            grade("a1", 1, true, "s3")
        )
        expect(computeColumnAverages([a1], students, grades, new Map(), 1).get("a1")).toBe(5)
    })

    it("una actividad sin ninguna nota válida queda en null", () => {
        const grades = gradesOf(grade("a1", 1, true, "s1"))
        expect(computeColumnAverages([a1], students, grades, new Map(), 1).get("a1")).toBeNull()
        expect(computeColumnAverages([a2], students, new Map(), new Map(), 1).get("a2")).toBeNull()
    })

    it("cuenta el cero como nota válida", () => {
        const grades = gradesOf(grade("a1", 0, false, "s1"), grade("a1", 4, false, "s2"))
        expect(computeColumnAverages([a1], students, grades, new Map(), 1).get("a1")).toBe(2)
    })

    it("promedia los aportes en columnas de eje o instrumento, solo de quien tiene aporte", () => {
        const summaries = new Map<string, number | null>([
            ["summary_g1_s1", 1],
            ["summary_g1_s2", 2],
            ["summary_g1_s3", null],
        ])
        expect(computeColumnAverages([summaryCol], students, new Map(), summaries, 1).get("summary_g1")).toBe(1.5)
    })

    it("los grupos vacíos no tienen promedio", () => {
        const avg = computeColumnAverages([empty], students, new Map(), new Map(), 1)
        expect(avg.has("empty")).toBe(false)
    })

    it("redondea una sola vez a los decimales de la escala", () => {
        const grades = gradesOf(
            grade("a1", 3, false, "s1"),
            grade("a1", 3, false, "s2"),
            grade("a1", 4, false, "s3")
        )
        expect(computeColumnAverages([a1], students, grades, new Map(), 1).get("a1")).toBe(3.3)
        expect(computeColumnAverages([a1], students, grades, new Map(), 2).get("a1")).toBe(3.33)
    })

    it("solo promedia a los estudiantes recibidos (filtro de búsqueda)", () => {
        const grades = gradesOf(grade("a1", 1, false, "s1"), grade("a1", 5, false, "s2"))
        expect(computeColumnAverages([a1], [students[1]!], grades, new Map(), 1).get("a1")).toBe(5)
    })

    it("encuentra la nota por id alterno de estudiante o de columna", () => {
        const grades = new Map([["a1_user9", grade("a1", 4, false, "user9")]])
        const withAltId = [{ id: "s1", studentId: "user9" }]
        expect(computeColumnAverages([a1], withAltId, grades, new Map(), 1).get("a1")).toBe(4)
    })
})
