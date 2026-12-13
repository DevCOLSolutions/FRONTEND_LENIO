"use client"

import type { ReactNode } from "react"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import SectionRenderer from "./nodes/section-renderer"
import TextRenderer from "./nodes/text-renderer"
import TitleRenderer from "./nodes/title-renderer"
import SubtitleRenderer from "./nodes/subtitle-renderer"
import SpacerRenderer from "./nodes/spacer-renderer"
import DividerRenderer from "./nodes/divider-renderer"
import PageBreakRenderer from "./nodes/page-break-renderer"
import InputRenderer from "./nodes/input-renderer"
import TextareaRenderer from "./nodes/textarea-renderer"
import CheckboxRenderer from "./nodes/checkbox-renderer"
import DateRenderer from "./nodes/date-renderer"
import SignatureRenderer from "./nodes/signature-renderer"
import ImageRenderer from "./nodes/image-renderer"
import QrRenderer from "./nodes/qr-renderer"
import TableRenderer from "./nodes/table-renderer"
import CodigoNumeracionRenderer from "./nodes/codigo-numeracion-renderer"

interface TemplateRendererProps {
    node: TemplateNode
    renderChild?: (child: TemplateNode) => ReactNode
}

export default function TemplateRenderer({ node, renderChild }: TemplateRendererProps) {
    const resolvedRenderChild = renderChild ?? ((child: TemplateNode) => <TemplateRenderer key={child.id} node={child} />)

    switch (node.type) {
        case "section": return <SectionRenderer node={node} renderChild={resolvedRenderChild} />
        case "text": return <TextRenderer node={node} />
        case "title": return <TitleRenderer node={node} />
        case "subtitle": return <SubtitleRenderer node={node} />
        case "spacer": return <SpacerRenderer node={node} />
        case "divider": return <DividerRenderer node={node} />
        case "pageBreak": return <PageBreakRenderer node={node} />
        case "input": return <InputRenderer node={node} />
        case "textarea": return <TextareaRenderer node={node} />
        case "checkbox": return <CheckboxRenderer node={node} />
        case "date": return <DateRenderer node={node} />
        case "signature": return <SignatureRenderer node={node} />
        case "image": return <ImageRenderer node={node} />
        case "qr": return <QrRenderer node={node} />
        case "table": return <TableRenderer node={node} />
        case "codigoNumeracion": return <CodigoNumeracionRenderer node={node} />
    }
}