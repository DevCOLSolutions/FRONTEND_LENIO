import type { NotasPeriodoProps } from "@/types/builderTemplate/node/template-node-props"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import { cellsOf, newCell, newRow, rowsOf } from "@/lib/builderTemplate/flow/flow-tree"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { levelNameOf, type ReportCardArea, type ReportCardData, type ReportCardSubject } from "./report-card-data"

export interface ReportCardRow extends ReportCardSubject {
    /** `area`: encabezado que agrupa sus asignaturas. `item`: una fila con toda su información. */
    kind: "area" | "item"
}

export interface ReportCardColumn {
    id: string
    label: string
    /** Proporción del ancho de la tabla. */
    width: number
    value: (row: ReportCardRow) => string
}

export const formatScore = (score: number | null | undefined, decimals: number) =>
    score === null || score === undefined ? "—" : score.toFixed(decimals)

/** La nota, o su desempeño en palabras cuando el colegio no muestra números (por ejemplo, en preescolar). */
export const scoreText = (score: number | null | undefined, props: Pick<NotasPeriodoProps, "mostrarNota">, data: ReportCardData) =>
    props.mostrarNota ? formatScore(score, data.decimals) : (levelNameOf(score ?? null, data.scale) ?? "—")

/** «Ciencias Naturales: Biología», o solo el área si su nombre ya incluye el de la asignatura. */
const joinNames = (area: string, subject: string) => (area.toLowerCase().includes(subject.toLowerCase()) ? area : `${area}: ${subject}`)

/** Filas de un área según lo que el colegio eligió mostrar. */
export function areaRows(area: ReportCardArea, contenido: NotasPeriodoProps["contenido"]): ReportCardRow[] {
    const items = area.subjects.map((subject): ReportCardRow => ({ ...subject, kind: "item" }))
    if (contenido === "asignaturas") return items

    const { subjects, ...own } = area
    if (contenido === "areas") {
        return [{
            ...own,
            kind: "item",
            descriptors: subjects.flatMap((s) => s.descriptors),
            observation: subjects.map((s) => s.observation).filter(Boolean).join(" ") || undefined,
            recovered: subjects.some((s) => s.recovered),
            absences: subjects.reduce((sum, s) => sum + s.absences, 0),
        }]
    }
    // Un área con una sola asignatura cabe en una fila: su nota es la misma.
    if (items.length === 1) return [{ ...items[0]!, name: joinNames(area.name, items[0]!.name) }]
    return [{ ...own, kind: "area", descriptors: [], absences: 0 }, ...items]
}

/** Columnas de la tabla, en el orden en que se leen. */
export function reportCardColumns(props: NotasPeriodoProps, data: ReportCardData): ReportCardColumn[] {
    const columns: ReportCardColumn[] = [
        { id: "name", label: props.contenido === "areas" ? "Área" : "Asignatura", width: 8, value: (row) => row.name },
    ]
    if (props.mostrarFallas) columns.push({ id: "absences", label: "Fallas", width: 1.1, value: (row) => (row.kind === "area" ? "" : String(row.absences)) })
    if (props.mostrarPeriodosAnteriores) {
        data.previousPeriods.forEach((label, i) =>
            columns.push({ id: `previous-${i}`, label, width: props.mostrarNota ? 1.1 : 1.8, value: (row) => scoreText(row.previous[i], props, data) })
        )
    }
    if (props.mostrarNota) {
        columns.push({ id: "score", label: "Nota", width: 1.1, value: (row) => `${formatScore(row.score, data.decimals)}${row.recovered ? " R" : ""}` })
    }
    if (props.mostrarDesempeno) columns.push({ id: "level", label: "Desempeño", width: 2, value: (row) => row.level ?? "—" })
    return columns
}

/**
 * Al imprimir, el bloque se reparte en una fila por área: así una tabla larga pasa a la hoja siguiente
 * entre un área y otra, en vez de cortarse. En el lienzo sigue siendo un solo bloque.
 */
export function splitReportCardRows<T extends TemplateNode>(root: T, areaCount: number): T {
    if (root.type !== "section" || areaCount < 2) return root
    const rows = rowsOf(root)
    const isGrades = (row: (typeof rows)[number]) => {
        const cells = cellsOf(row)
        return cells.length === 1 && cells[0]!.children.length === 1 && cells[0]!.children[0]!.type === "notasPeriodo"
    }
    if (!rows.some(isGrades)) return root

    const children = rows.flatMap((row) => {
        const block = cellsOf(row)[0]?.children[0]
        if (!isGrades(row) || block?.type !== "notasPeriodo") return [row]
        return Array.from({ length: areaCount }, (_, tramo) => ({
            ...newRow([newCell([{
                ...createNode("notasPeriodo", { props: { ...block.props, tramo } }),
                id: `${block.id}-${tramo}`,
                style: { ...block.style, padding: 0 },
            }])]),
            id: `${row.id}-${tramo}`,
        }))
    })
    return { ...root, children }
}
