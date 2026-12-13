import { GridConfig } from "./grid-config"

/**
 * Representa un grid completamente calculado para un lienzo.
 * Todos los valores están expresados en milímetros.
 */
export interface GridDefinition {
    /**
     * Configuración utilizada para construir el grid.
     */
    config: GridConfig

    /**
     * Ancho total de la página.
     */
    pageWidthMm: number

    /**
     * Alto total de la página.
     */
    pageHeightMm: number

    /**
     * Ancho disponible después de aplicar márgenes.
     */
    usableWidthMm: number

    /**
     * Alto disponible después de aplicar márgenes.
     */
    usableHeightMm: number

    /**
     * Ancho de una columna.
     */
    columnWidthMm: number

    /**
     * Cantidad total de filas que caben en el área útil.
     */
    totalRows: number
}