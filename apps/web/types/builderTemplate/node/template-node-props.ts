// types/builderTemplate/template-node-props.ts

import { TextAlign } from "./template-style"

export type VerticalAlign = "top" | "middle" | "bottom"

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
    /** Rol del contenedor en el documento de flujo: `row` es una fila de columnas y `cell` una columna dentro de ella. */
    layout?: "row" | "cell"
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

export type PageBreakProps = Record<string, never>

export type TituloNivel = 1 | 2 | 3

export interface TitleProps {
    value: string
    level: TituloNivel
    align?: TextAlign
    verticalAlign?: VerticalAlign
}

export interface SubtitleProps {
    value: string
    level: TituloNivel
    align?: TextAlign
    verticalAlign?: VerticalAlign
}

export interface TextProps {
    value: string
    align?: TextAlign
    permitirSaltosDeLinea?: boolean
    verticalAlign?: VerticalAlign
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

export type CodigoSegmentoTipo = "fijo" | "contador"

export interface CodigoSegmento {
    id: string
    type: CodigoSegmentoTipo
    value: string
}

export interface CodigoNumeracionProps {
    segmentos: CodigoSegmento[]
    separador: string
    inicio: number
    rellenoCeros?: number
    autoAsignar: boolean
    valorManual?: string
    valorActual?: string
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
    | CodigoNumeracionProps