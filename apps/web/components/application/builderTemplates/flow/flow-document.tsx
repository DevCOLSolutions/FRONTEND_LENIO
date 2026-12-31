"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { FileText } from "lucide-react"
import type { PageBand } from "@/types/builderTemplate/template-page"
import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { MM_TO_PX, pageGeometry } from "@/lib/builderTemplate/flow/flow-page"
import { paginate } from "@/lib/builderTemplate/flow/flow-paginate"
import { cellsOf, rowsOf } from "@/lib/builderTemplate/flow/flow-tree"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { PreviewContext } from "../renderer/preview-context"
import { NumberingContext } from "../renderer/numbering-context"
import { computeQuestionNumbers } from "@/lib/builderTemplate/question-numbering"
import { resolveVariables, useFill } from "../renderer/fill-context"
import FlowRow from "./flow-row"
import { useDropAtEnd } from "./flow-drop-context"

const hasPageBreak = (row: SectionNode) =>
    cellsOf(row).some((cell) => cell.children.some((leaf: TemplateNode) => leaf.type === "pageBreak"))

interface FlowDocumentProps {
    root: SectionNode
    canvas: TemplateCanvas
    /** `edit`: el lienzo. `view`: tal como se imprime (vista previa y diligenciamiento). */
    mode: "edit" | "view"
    zoom?: number
    /** Palabra que cruza cada hoja, como «BORRADOR». */
    watermark?: string
}

/** El documento en flujo, repartido en hojas: lo que no cabe en una hoja pasa solo a la siguiente. */
export default function FlowDocument({ root, canvas, mode, zoom = 1, watermark }: FlowDocumentProps) {
    const geometry = pageGeometry(canvas)
    const [heights, setHeights] = useState<Record<string, number>>({})
    const onMeasure = useCallback((id: string, height: number) => {
        setHeights((prev) => (prev[id] === height ? prev : { ...prev, [id]: height }))
    }, [])

    const rows = useMemo(() => rowsOf(root), [root])
    const capacity = geometry.bodyHeightMm * MM_TO_PX
    const pages = useMemo(
        () =>
            paginate(
                rows.map((row) => ({ id: row.id, height: heights[row.id] ?? 0, breakAfter: hasPageBreak(row) })),
                capacity
            ),
        [rows, heights, capacity]
    )
    const setPageCount = useTemplateBuilderStore((state) => state.setPageCount)
    useEffect(() => {
        if (mode === "edit") setPageCount(pages.length)
    }, [mode, pages.length, setPageCount])
    const questionNumbers = useMemo(() => computeQuestionNumbers(rows), [rows])
    const rowById = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows])

    const dropAtEnd = useDropAtEnd()
    const { page } = canvas
    const editing = mode === "edit"

    return (
        <PreviewContext.Provider value={!editing}>
            <NumberingContext.Provider value={questionNumbers}>
            <div data-flow-canvas style={{ ["--flow-zoom" as string]: zoom }} className="flex w-max flex-col items-center gap-8 print:gap-0">
                {pages.map((rowIds, pageIndex) => (
                    <section
                        key={pageIndex}
                        data-flow-page
                        className="relative box-border flex flex-col bg-white text-black shadow-lg ring-1 ring-black/5 print:break-after-page print:shadow-none print:ring-0"
                        style={{
                            width: `${geometry.widthMm}mm`,
                            height: `${geometry.heightMm}mm`,
                            padding: `${page.margenes.top}mm ${page.margenes.right}mm ${page.margenes.bottom}mm ${page.margenes.left}mm`,
                            fontFamily: page.fontFamily ? `'${page.fontFamily}', sans-serif` : undefined,
                        }}
                    >
                        {page.header?.enabled && (
                            <PageBandView band={page.header} edge="header" heightMm={geometry.headerMm} pageNumber={pageIndex + 1} totalPages={pages.length} />
                        )}

                        <div className={editing ? "min-h-0 flex-1" : "min-h-0 flex-1 overflow-hidden"}>
                            {rowIds.map((id, rowIndex) => {
                                const row = rowById.get(id)
                                return row ? <FlowRow key={id} row={row} mode={mode} zoom={zoom} joinPrevious={rowIndex > 0} onMeasure={onMeasure} /> : null
                            })}
                            {editing && rows.length === 0 && <EmptyDocument active={dropAtEnd} />}
                            {editing && rows.length > 0 && dropAtEnd && pageIndex === pages.length - 1 && (
                                <div className="pointer-events-none mt-1 h-0.5 rounded-full bg-primary" />
                            )}
                        </div>

                        {page.footer?.enabled && (
                            <PageBandView band={page.footer} edge="footer" heightMm={geometry.footerMm} pageNumber={pageIndex + 1} totalPages={pages.length} />
                        )}
                        {watermark && <Watermark text={watermark} />}
                    </section>
                ))}
            </div>
            </NumberingContext.Provider>
        </PreviewContext.Provider>
    )
}

function Watermark({ text }: { text: string }) {
    return (
        <div aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
            <span className="-rotate-45 text-[80pt] font-bold tracking-widest text-slate-500/15">{text}</span>
        </div>
    )
}

function EmptyDocument({ active }: { active: boolean }) {
    return (
        <div
            className={`flex h-40 flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed transition-colors ${active ? "border-primary bg-primary/5 text-primary" : "border-slate-200 text-slate-400"}`}
        >
            <FileText className="size-5" />
            <p className="text-sm font-medium text-slate-500">El documento está vacío</p>
            <p className="max-w-xs text-center text-xs">Arrastra un componente desde la izquierda o haz clic en uno para agregarlo.</p>
        </div>
    )
}

interface PageBandViewProps {
    band: PageBand
    edge: "header" | "footer"
    heightMm: number
    pageNumber: number
    totalPages: number
}

function PageBandView({ band, edge, heightMm, pageNumber, totalPages }: PageBandViewProps) {
    const fill = useFill()
    const variables = { ...(fill?.variables ?? {}), pagina: String(pageNumber), paginas: String(totalPages) }
    const text = (value: string) => resolveVariables(value, variables)

    return (
        <div
            className={`grid shrink-0 grid-cols-3 items-center gap-3 text-[9pt] text-slate-700 ${edge === "header" ? "border-b" : "border-t"} border-slate-300`}
            style={{ height: `${heightMm}mm` }}
        >
            <span className="truncate text-left">{text(band.left)}</span>
            <span className="truncate text-center font-medium">{text(band.center)}</span>
            <span className="truncate text-right">{text(band.right)}</span>
        </div>
    )
}
