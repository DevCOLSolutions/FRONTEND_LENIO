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

/** `escudo`: el del colegio, tomado de sus datos institucionales. */
export type ImagenFuente = "gallery" | "upload" | "url" | "escudo"
export type ImagenAjuste = "contain" | "cover" | "stretch"

export interface ImageProps {
    fuente: ImagenFuente
    /** Id (publicId) de la imagen en la galería del espacio; el archivo se pide al servidor al dibujar. */
    galleryImageId?: string
    /** URL externa, o imagen incrustada de documentos antiguos. */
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

export interface ChoiceOption {
    id: string
    label: string
}

/** Pregunta de selección: `label` es el enunciado. Con `multiple` se pueden marcar varias opciones. */
/** Las preguntas se numeran solas (1., 2., 3.…) salvo que `numerar` sea false. */
export interface NumberableProps {
    numerar?: boolean
}

export interface ChoiceProps extends BaseInputProps, NumberableProps {
    opciones: ChoiceOption[]
    multiple?: boolean
    /** Clave de respuestas: ids de las opciones correctas. Solo la ve quien edita el documento. */
    correctas?: string[]
}

/** Afirmación para responder verdadero o falso: `label` es la afirmación. */
export interface TrueFalseProps extends BaseInputProps, NumberableProps {
    /** Clave de respuestas: true si la afirmación es verdadera. */
    correcta?: boolean
}

/** Texto con espacios en blanco por completar; cada hueco se marca con `___` en `texto`. */
export interface ClozeProps extends NumberableProps {
    texto: string
    obligatorio?: boolean
    soloLectura?: boolean
    /** Clave de respuestas: la respuesta esperada de cada espacio, en orden. */
    respuestas?: string[]
}

export type LinesEstilo = "rayado" | "cuadriculado"

/** Renglones o cuadrícula para responder a mano. */
export interface LinesProps {
    cantidad: number
    estilo: LinesEstilo
}

export type CalloutVariante = "nota" | "importante" | "recuerda"

/** Recuadro destacado: una nota, una instrucción importante o algo para recordar. */
export interface CalloutProps {
    variante: CalloutVariante
    titulo?: string
    texto: string
}

export type NotasPeriodoContenido = "areas-asignaturas" | "asignaturas" | "areas"

/** Tabla del boletín que se llena sola con las notas del estudiante. */
export interface NotasPeriodoProps {
    contenido: NotasPeriodoContenido
    mostrarNota: boolean
    mostrarDesempeno: boolean
    mostrarDescriptores: boolean
    mostrarObservacion: boolean
    mostrarDocente: boolean
    mostrarFallas: boolean
    mostrarPeriodosAnteriores: boolean
    mostrarPromedio: boolean
    mostrarPuesto: boolean
    mostrarEscala: boolean
    colorEncabezado: string
    /** Solo al imprimir: el área que dibuja este tramo de la tabla. Nunca se guarda. */
    tramo?: number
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
    | ChoiceProps
    | TrueFalseProps
    | ClozeProps
    | LinesProps
    | CalloutProps
    | NotasPeriodoProps