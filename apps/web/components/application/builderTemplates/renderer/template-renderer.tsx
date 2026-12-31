"use client"

import { TemplateNode } from "@/types/builderTemplate/template-node"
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
import ChoiceRenderer from "./nodes/choice-renderer"
import TrueFalseRenderer from "./nodes/true-false-renderer"
import ClozeRenderer from "./nodes/cloze-renderer"
import LinesRenderer from "./nodes/lines-renderer"
import CalloutRenderer from "./nodes/callout-renderer"
import NotasPeriodoRenderer from "./nodes/notas-periodo-renderer"

interface TemplateRendererProps {
    node: TemplateNode
}

export default function TemplateRenderer({ node }: TemplateRendererProps) {
    switch (node.type) {
        case "section": return <>{node.children.map((child) => <TemplateRenderer key={child.id} node={child} />)}</>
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
        case "choice": return <ChoiceRenderer node={node} />
        case "trueFalse": return <TrueFalseRenderer node={node} />
        case "cloze": return <ClozeRenderer node={node} />
        case "lines": return <LinesRenderer node={node} />
        case "callout": return <CalloutRenderer node={node} />
        case "notasPeriodo": return <NotasPeriodoRenderer node={node} />
    }
}