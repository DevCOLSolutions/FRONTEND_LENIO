import {
    SectionProps, SpacerProps, DividerProps, PageBreakProps,
    TitleProps, SubtitleProps, TextProps,
    ImageProps, QrProps,
    InputProps, TextareaProps, CheckboxProps, DateProps, SignatureProps,
    TableProps,
} from "./template-node-props"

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
}