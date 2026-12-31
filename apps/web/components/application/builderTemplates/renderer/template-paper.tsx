"use client"

import { useMemo } from "react"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import { ensureFlowRoot } from "@/lib/builderTemplate/flow/flow-migration"
import { splitReportCardRows } from "@/lib/builderTemplate/report-card/report-card-rows"
import { useReportCard } from "./report-card/report-card-context"
import FlowDocument from "../flow/flow-document"

interface TemplatePaperProps {
    root: TemplateNode
    canvas: TemplateCanvas
    /** Palabra que cruza cada hoja, como «BORRADOR». */
    watermark?: string
}

/** El documento dibujado hoja por hoja, tal como se imprime. Dentro de un `FillContext` los campos se pueden llenar. */
export default function TemplatePaper({ root, canvas, watermark }: TemplatePaperProps) {
    // Los formatos guardados con la cuadrícula antigua se convierten al vuelo, sin tocar lo guardado.
    // Se memoriza: la conversión crea ids nuevos y la paginación los usa como llave.
    const areaCount = useReportCard().data.areas.length
    const flowRoot = useMemo(() => splitReportCardRows(ensureFlowRoot(root, canvas), areaCount), [root, canvas, areaCount])
    return <FlowDocument root={flowRoot} canvas={canvas} mode="view" watermark={watermark} />
}
