export type TamanoPagina = "a4" | "carta" | "oficio" | "circular"
export type OrientacionPagina = "portrait" | "landscape"

export interface TemplateMargenes {
    top: number // mm
    bottom: number
    left: number
    right: number
}

export const MARGENES_DEFAULT: TemplateMargenes = {
    top: 20,
    bottom: 20,
    left: 20,
    right: 20,
}

export interface TemplatePage {
    tamano: TamanoPagina
    orientacion?: OrientacionPagina
    margenes: TemplateMargenes
    fontFamily?: string
}