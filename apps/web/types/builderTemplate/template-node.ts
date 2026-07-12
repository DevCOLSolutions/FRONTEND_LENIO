// types/template-node.ts
import { TemplateNodeLayout } from "./template-layout"
import { TemplateNodeStyle } from "./template-style"
import {
    SectionProps, SpacerProps, DividerProps, PageBreakProps,
    TitleProps, SubtitleProps, TextProps,
    ImageProps, QrProps,
    InputProps, TextareaProps, CheckboxProps, DateProps, SignatureProps,
    TableProps,
} from "./template-node-props"

interface BaseNode {
    id: string
    layout: TemplateNodeLayout
    style: TemplateNodeStyle
}

// Único nodo con children real
export interface SectionNode extends BaseNode {
    type: "section"
    props: SectionProps
    children: TemplateNode[]
}

// El resto no declara children
export interface SpacerNode extends BaseNode { type: "spacer"; props: SpacerProps }
export interface DividerNode extends BaseNode { type: "divider"; props: DividerProps }
export interface PageBreakNode extends BaseNode { type: "pageBreak"; props: PageBreakProps }
export interface TitleNode extends BaseNode { type: "title"; props: TitleProps }
export interface SubtitleNode extends BaseNode { type: "subtitle"; props: SubtitleProps }
export interface TextNode extends BaseNode { type: "text"; props: TextProps }
export interface ImageNode extends BaseNode { type: "image"; props: ImageProps }
export interface QrNode extends BaseNode { type: "qr"; props: QrProps }
export interface InputNode extends BaseNode { type: "input"; props: InputProps }
export interface TextareaNode extends BaseNode { type: "textarea"; props: TextareaProps }
export interface CheckboxNode extends BaseNode { type: "checkbox"; props: CheckboxProps }
export interface DateNode extends BaseNode { type: "date"; props: DateProps }
export interface SignatureNode extends BaseNode { type: "signature"; props: SignatureProps }
export interface TableNode extends BaseNode { type: "table"; props: TableProps }

export type TemplateNode =
    | SectionNode
    | SpacerNode
    | DividerNode
    | PageBreakNode
    | TitleNode
    | SubtitleNode
    | TextNode
    | ImageNode
    | QrNode
    | InputNode
    | TextareaNode
    | CheckboxNode
    | DateNode
    | SignatureNode
    | TableNode