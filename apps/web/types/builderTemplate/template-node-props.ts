// types/builderTemplate/template-node-props.ts

import { TextAlign } from "./template-style"



export interface BaseInputProps {
    label: string
    obligatorio?: boolean
    soloLectura?: boolean
    variable?: string
}

export interface SectionProps {
    name?: string
    columns?: number
    gap?: number
    direction?: "vertical"
    collapsible?: boolean
    defaultCollapsed?: boolean
}

export interface SpacerProps {
    height: number
    width?: number
}

export interface DividerProps {
    direction?: "horizontal"
    color?: string
    thickness?: number
    marginTop?: number
    marginBottom?: number
}

export interface PageBreakProps { }

export type TituloNivel = 1 | 2 | 3

export interface TitleProps {
    value: string
    level: TituloNivel
    align?: TextAlign
}

export interface SubtitleProps {
    value: string
    level: TituloNivel
    align?: TextAlign
}

export interface TextProps {
    value: string
    align?: TextAlign
    permitirSaltosDeLinea?: boolean
}

export type ImagenFuente = "upload" | "url"
export type ImagenAjuste = "contain" | "cover" | "stretch"

export interface ImageProps {
    fuente: ImagenFuente
    src: string
    ajuste: ImagenAjuste
    align?: TextAlign
    mantenerProporcion?: boolean
}

export type QrNivelCorreccion = "L" | "M" | "Q" | "H"

export interface QrProps {
    value: string
    size: number
    nivelCorreccion: QrNivelCorreccion
    margin?: number
}

export interface InputProps extends BaseInputProps {
    placeholder?: string
    valorInicial?: string
    maxLength?: number
}

export interface TextareaProps extends BaseInputProps {
    placeholder?: string
    valorInicial?: string
    maxLength?: number
    rows?: number
}

export interface CheckboxProps extends BaseInputProps {
    marcadoPorDefecto?: boolean
}

export interface DateProps extends BaseInputProps {
    fechaPorDefecto?: string
    formato?: string
    permitirEdicion?: boolean
}

export interface SignatureFirmante {
    nombre?: string
    cargo?: string
    variableNombre?: string
    variableCargo?: string
}

export type SignatureCapturaTipo = "ninguna" | "dibujo" | "imagen" | "texto"

export interface SignatureCaptura {
    tipo: SignatureCapturaTipo
    requerida?: boolean
}

export interface SignatureProps {
    firmante: SignatureFirmante
    captura: SignatureCaptura
    mostrarLinea?: boolean
}

export interface TableColumn {
    id: string
    label: string
    width?: number
}

export interface TableProps {
    columns: TableColumn[]
    mostrarEncabezado?: boolean
    mostrarPie?: boolean
    filasIniciales: number
    permitirAgregarFilas?: boolean
}

export type TemplateNodeProps =
    | SectionProps
    | SpacerProps
    | DividerProps
    | PageBreakProps
    | TitleProps
    | SubtitleProps
    | TextProps
    | ImageProps
    | QrProps
    | InputProps
    | TextareaProps
    | CheckboxProps
    | DateProps
    | SignatureProps
    | TableProps