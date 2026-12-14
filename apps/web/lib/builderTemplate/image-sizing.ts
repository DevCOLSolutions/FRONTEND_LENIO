import { FLOW_COLUMNS } from "@/lib/builderTemplate/flow/flow-tree"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"

/** Una imagen se dibuja a 96 píxeles por pulgada, igual que en el navegador y al imprimir. */
const MM_PER_PX = 25.4 / 96

export interface ImageSize {
    width: number
    height: number
}

/**
 * Cuántas columnas y filas del lienzo necesita una imagen para verse a su tamaño real.
 * Si es más ancha que el área útil de la hoja, se reduce a todo el ancho conservando su proporción.
 * Sin dimensiones conocidas devuelve `null` y el bloque conserva su tamaño por defecto.
 */
export function imageSizeInGrid(image: ImageSize, usableWidthMm: number): { colSpan: number; rowSpan: number } | null {
    if (!(image.width > 0) || !(image.height > 0) || !(usableWidthMm > 0)) return null

    const naturalWidthMm = image.width * MM_PER_PX
    const naturalHeightMm = image.height * MM_PER_PX
    const columnMm = usableWidthMm / FLOW_COLUMNS

    // Se redondea hacia arriba: la celda nunca queda más angosta que la imagen.
    const colSpan = Math.min(FLOW_COLUMNS, Math.max(1, Math.ceil(naturalWidthMm / columnMm - 1e-9)))
    const shownWidthMm = Math.min(naturalWidthMm, usableWidthMm)
    const shownHeightMm = naturalHeightMm * (shownWidthMm / naturalWidthMm)
    const rowSpan = Math.max(1, Math.ceil(shownHeightMm / GRID_ROW_HEIGHT_MM - 1e-9))

    return { colSpan, rowSpan }
}
