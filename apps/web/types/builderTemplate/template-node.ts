// types/template-node.ts
import { TemplateNodeStyle } from "./node/template-style"
import {
    SectionProps, SpacerProps, DividerProps, PageBreakProps,
    TitleProps, SubtitleProps, TextProps,
    ImageProps, QrProps,
    InputProps, TextareaProps, CheckboxProps, DateProps, SignatureProps,
    TableProps, CodigoNumeracionProps,
    ChoiceProps, TrueFalseProps, ClozeProps, LinesProps, CalloutProps, NotasPeriodoProps,
} from "./node/template-node-props"
import { NodePlacement } from "./node/node-placement"

interface BaseNode {
    id: string

    /**
     * Ubicación del nodo dentro del grid.
     */
    placement: NodePlacement

    /**
     * Apariencia visual.
     */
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
export interface CodigoNumeracionNode extends BaseNode { type: "codigoNumeracion"; props: CodigoNumeracionProps }
export interface ChoiceNode extends BaseNode { type: "choice"; props: ChoiceProps }
export interface TrueFalseNode extends BaseNode { type: "trueFalse"; props: TrueFalseProps }
export interface ClozeNode extends BaseNode { type: "cloze"; props: ClozeProps }
export interface LinesNode extends BaseNode { type: "lines"; props: LinesProps }
export interface CalloutNode extends BaseNode { type: "callout"; props: CalloutProps }
export interface NotasPeriodoNode extends BaseNode { type: "notasPeriodo"; props: NotasPeriodoProps }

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
    | CodigoNumeracionNode
    | ChoiceNode
    | TrueFalseNode
    | ClozeNode
    | LinesNode
    | CalloutNode
    | NotasPeriodoNode
