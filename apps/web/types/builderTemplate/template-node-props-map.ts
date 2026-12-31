import {
    SectionProps, SpacerProps, DividerProps, PageBreakProps,
    TitleProps, SubtitleProps, TextProps,
    ImageProps, QrProps,
    InputProps, TextareaProps, CheckboxProps, DateProps, SignatureProps,
    TableProps, CodigoNumeracionProps,
    ChoiceProps, TrueFalseProps, ClozeProps, LinesProps, CalloutProps, NotasPeriodoProps,
} from "./node/template-node-props"

export interface TemplateNodePropsMap {
    section: SectionProps
    spacer: SpacerProps
    divider: DividerProps
    pageBreak: PageBreakProps
    title: TitleProps
    subtitle: SubtitleProps
    text: TextProps
    image: ImageProps
    qr: QrProps
    input: InputProps
    textarea: TextareaProps
    checkbox: CheckboxProps
    date: DateProps
    signature: SignatureProps
    table: TableProps
    codigoNumeracion: CodigoNumeracionProps
    choice: ChoiceProps
    trueFalse: TrueFalseProps
    cloze: ClozeProps
    lines: LinesProps
    callout: CalloutProps
    notasPeriodo: NotasPeriodoProps
}