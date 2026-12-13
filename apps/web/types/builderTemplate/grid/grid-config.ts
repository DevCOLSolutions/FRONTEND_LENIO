export interface GridConfig {
    columns: number
    rowHeightMm: number
    columnGapMm?: number

    /**
     * Separación entre filas (opcional).
     */
    rowGapMm?: number
}