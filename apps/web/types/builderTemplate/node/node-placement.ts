export interface NodePlacement {
    /**
     * Fila donde comienza el nodo.
     */
    row: number

    /**
     * Columna donde comienza el nodo.
     */
    column: number

    /**
     * Cantidad de filas que ocupa.
     */
    rowSpan: number

    /**
     * Cantidad de columnas que ocupa.
     */
    colSpan: number
}