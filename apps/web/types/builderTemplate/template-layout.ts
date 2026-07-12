export interface TemplateNodeLayout {
    colSpan: number // 1-12, ancho del nodo en columnas de grid
    rowSpan?: number // alto en unidades de fila; opcional, se calcula automático si no se define
    colStart?: number // opcional: posición fija de inicio (1-12); si se omite, fluye después del nodo anterior
}

export const COL_SPAN_MIN = 1
export const COL_SPAN_MAX = 12

export function colSpanValido(colSpan: number): boolean {
    return colSpan >= COL_SPAN_MIN && colSpan <= COL_SPAN_MAX
}