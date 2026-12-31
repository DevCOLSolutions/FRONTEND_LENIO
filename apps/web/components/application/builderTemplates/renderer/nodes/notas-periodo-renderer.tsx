import { fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { areaRows, formatScore, reportCardColumns, scoreText, type ReportCardColumn, type ReportCardRow } from "@/lib/builderTemplate/report-card/report-card-rows"
import type { NotasPeriodoProps } from "@/types/builderTemplate/node/template-node-props"
import type { NotasPeriodoNode } from "@/types/builderTemplate/template-node"
import { cn } from "@workspace/ui/lib/utils"
import { useReportCard } from "../report-card/report-card-context"

const CELL = "border border-slate-300 px-1.5 py-1 align-top"

/** Las notas del periodo por área y asignatura, con las columnas que eligió el colegio. */
export default function NotasPeriodoRenderer({ node }: { node: NotasPeriodoNode }) {
    const { props } = node
    const { data, isExample } = useReportCard()
    const columns = reportCardColumns(props, data)
    const totalWidth = columns.reduce((sum, column) => sum + column.width, 0)

    // Al imprimir, cada área es un tramo de la misma tabla: el primero lleva los títulos y el último, el resumen.
    const slice = props.tramo
    const areas = slice === undefined ? data.areas : data.areas.slice(slice, slice + 1)
    const isFirst = slice === undefined || slice === 0
    const isLast = slice === undefined || slice >= data.areas.length - 1

    return (
        <div style={{ fontSize: fontSizeCss(node.style.fontSize ?? 10), printColorAdjust: "exact" }} className={cn("w-full", slice !== undefined && "px-1")}>
            <table className="w-full table-fixed border-collapse">
                <colgroup>
                    {columns.map((column) => <col key={column.id} style={{ width: `${(column.width / totalWidth) * 100}%` }} />)}
                </colgroup>
                {isFirst && (
                    <thead>
                        <tr style={{ backgroundColor: props.colorEncabezado }}>
                            {columns.map((column) => (
                                <th key={column.id} className={cn(CELL, "font-semibold break-words", column.id === "name" ? "text-left" : "text-center")}>{column.label}</th>
                            ))}
                        </tr>
                    </thead>
                )}
                <tbody className={isFirst ? undefined : "[&>tr:first-child>td]:border-t-0"}>
                    {areas.flatMap((area) => areaRows(area, props.contenido).map((row) => <GradeRow key={`${area.name}-${row.kind}-${row.name}`} row={row} columns={columns} props={props} />))}
                </tbody>
            </table>
            {isLast && <Summary props={props} />}
            {isLast && isExample && <p className="mt-1 text-slate-400 italic">Notas de ejemplo.</p>}
        </div>
    )
}

function GradeRow({ row, columns, props }: { row: ReportCardRow; columns: ReportCardColumn[]; props: NotasPeriodoProps }) {
    const isArea = row.kind === "area"
    return (
        <tr className={isArea ? "bg-slate-100 font-semibold" : undefined}>
            {columns.map((column) =>
                column.id === "name" ? (
                    <td key={column.id} className={cn(CELL, "text-left break-words")}>
                        <span className={isArea ? undefined : "font-medium"}>{row.name}</span>
                        {props.mostrarDocente && row.teacher && <span className="text-slate-500"> · {row.teacher}</span>}
                        {props.mostrarDescriptores && row.descriptors.map((descriptor) => <p key={descriptor} className="text-slate-600">{descriptor}</p>)}
                        {props.mostrarObservacion && row.observation && <p className="text-slate-600 italic">{row.observation}</p>}
                    </td>
                ) : (
                    <td key={column.id} className={cn(CELL, "text-center", (column.id === "score" || column.id === "level") && row.passing === false && "font-semibold text-red-700")}>
                        {column.value(row)}
                    </td>
                )
            )}
        </tr>
    )
}

function Summary({ props }: { props: NotasPeriodoProps }) {
    const { data } = useReportCard()
    const hasRecovery = props.mostrarNota && data.areas.some((area) => area.subjects.some((subject) => subject.recovered))
    const totals = [
        props.mostrarPromedio && `Promedio del periodo: ${scoreText(data.average, props, data)}`,
        props.mostrarPuesto && data.rank && `Puesto: ${data.rank.position} de ${data.rank.total}`,
    ].filter(Boolean)
    const notes = [
        props.mostrarEscala && `Escala: ${data.scale.map((level) => `${level.name}${props.mostrarNota ? ` ${formatScore(level.min, data.decimals)} a ${formatScore(level.max, data.decimals)}` : ""}`).join(" · ")}.`,
        hasRecovery && "R: recuperó el periodo.",
    ].filter(Boolean)
    return (
        <>
            {totals.length > 0 && <p className="mt-1 font-semibold">{totals.join(" · ")}</p>}
            {notes.length > 0 && <p className="mt-1 text-slate-500">{notes.join(" ")}</p>}
        </>
    )
}
