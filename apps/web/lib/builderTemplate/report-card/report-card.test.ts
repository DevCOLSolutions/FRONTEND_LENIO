import { describe, expect, it } from "vitest"
import { buildInitialDocument } from "@/lib/builderTemplate/initial-document"
import { ensureFlowRoot } from "@/lib/builderTemplate/flow/flow-migration"
import { rowsOf } from "@/lib/builderTemplate/flow/flow-tree"
import { TEMPLATE_NODE_DEFINITIONS } from "@/lib/builderTemplate/template-node-registry"
import type { NotasPeriodoProps } from "@/types/builderTemplate/node/template-node-props"
import { EXAMPLE_REPORT_CARD, exampleReportCardVariables } from "./example-report-card"
import { areaRows, reportCardColumns, splitReportCardRows } from "./report-card-rows"
import { REPORT_CARD_VARIABLES } from "./report-card-variables"

const defaults = TEMPLATE_NODE_DEFINITIONS.notasPeriodo.defaultProps
const ids = (changes: Partial<NotasPeriodoProps>) => reportCardColumns({ ...defaults, ...changes }, EXAMPLE_REPORT_CARD).map((c) => c.id)
const areaNamed = (name: string) => EXAMPLE_REPORT_CARD.areas.find((a) => a.name === name)!

describe("notas del periodo", () => {
    it("muestra solo las columnas que eligió el colegio", () => {
        expect(ids({})).toEqual(["name", "absences", "previous-0", "score", "level"])
        expect(ids({ mostrarNota: false, mostrarFallas: false, mostrarPeriodosAnteriores: false })).toEqual(["name", "level"])
    })

    it("sin notas, los periodos anteriores salen en palabras", () => {
        const previous = (mostrarNota: boolean) => reportCardColumns({ ...defaults, mostrarNota }, EXAMPLE_REPORT_CARD).find((c) => c.id === "previous-0")!
        const [row] = areaRows(areaNamed("Ciencias Naturales"), "asignaturas")
        expect([previous(true).value(row!), previous(false).value(row!)]).toEqual(["4.0", "Alto"])
    })

    it("un área con una sola asignatura ocupa una fila y conserva los dos nombres si son distintos", () => {
        const science = areaNamed("Ciencias Naturales")
        const named = (area: string, subject: string) => areaRows({ ...science, name: area, subjects: [{ ...science.subjects[0]!, name: subject }] }, "areas-asignaturas").map((r) => r.name)
        expect(named("Ciencias Naturales", "Biología")).toEqual(["Ciencias Naturales: Biología"])
        expect(named("Educación Artística y Cultural", "Educación Artística")).toEqual(["Educación Artística y Cultural"])
    })

    it("agrupa por área sin repetir la que tiene una sola asignatura con su nombre", () => {
        expect(areaRows(areaNamed("Humanidades"), "areas-asignaturas").map((r) => [r.kind, r.name])).toEqual([["area", "Humanidades"], ["item", "Lengua Castellana"], ["item", "Inglés"]])
        expect(areaRows(areaNamed("Ciencias Sociales"), "areas-asignaturas").map((r) => r.kind)).toEqual(["item"])
    })

    it("por áreas suma las fallas y conserva los descriptores de sus asignaturas", () => {
        const [row, ...rest] = areaRows(areaNamed("Humanidades"), "areas")
        expect(rest).toEqual([])
        expect(row).toMatchObject({ name: "Humanidades", absences: 2, recovered: true })
        expect(row!.descriptors).toHaveLength(2)
    })

    it("señala la nota que incluye una recuperación", () => {
        const score = reportCardColumns(defaults, EXAMPLE_REPORT_CARD).find((c) => c.id === "score")!
        expect(areaRows(areaNamed("Humanidades"), "asignaturas").map(score.value)).toEqual(["4.6", "3.0 R"])
    })
})

describe("plantilla del boletín", () => {
    const { root, canvas, variables } = buildInitialDocument("boletin")

    it("trae el bloque de notas y sus datos; los demás documentos nacen vacíos", () => {
        expect(JSON.stringify(root)).toContain("notasPeriodo")
        expect(variables).toEqual(REPORT_CARD_VARIABLES)
        expect(buildInitialDocument("formato")).toMatchObject({ root: { children: [] }, variables: [] })
    })

    it("solo usa datos que el boletín sabe llenar", () => {
        const used = [...JSON.stringify([root, canvas]).matchAll(/\{\{(\w+)\}\}/g)].map((m) => m[1]!).filter((key) => !["pagina", "paginas"].includes(key))
        const known = Object.keys(exampleReportCardVariables(null, "31/12/2026"))
        expect(used.filter((key) => !known.includes(key))).toEqual([])
        expect(REPORT_CARD_VARIABLES.map((v) => v.key).sort()).toEqual(known.sort())
    })

    it("al imprimir reparte las notas en una fila por área, sin cambiar lo demás", () => {
        const flow = ensureFlowRoot(root, canvas)
        const split = splitReportCardRows(flow, 7)
        expect(rowsOf(split)).toHaveLength(rowsOf(flow).length + 6)
        expect(new Set(rowsOf(split).map((r) => r.id)).size).toBe(rowsOf(split).length)
        const plain = ensureFlowRoot(buildInitialDocument("formato").root, canvas)
        expect(splitReportCardRows(plain, 7)).toBe(plain)
    })
})
