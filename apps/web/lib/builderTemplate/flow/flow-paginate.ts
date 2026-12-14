export interface PaginateRow {
    id: string
    /** Alto medido de la fila, en px. */
    height: number
    /** La fila termina la hoja (contiene un salto de página). */
    breakAfter?: boolean
}

/**
 * Reparte las filas en hojas sin partir ninguna: una fila que no cabe pasa completa a la hoja siguiente.
 * Una fila más alta que la hoja se queda sola en la suya.
 */
export function paginate(rows: PaginateRow[], capacity: number): string[][] {
    const pages: string[][] = [[]]
    let used = 0
    for (const row of rows) {
        let current = pages[pages.length - 1]!
        if (current.length > 0 && used + row.height > capacity) {
            current = []
            pages.push(current)
            used = 0
        }
        current.push(row.id)
        used += row.height
        if (row.breakAfter) {
            pages.push([])
            used = 0
        }
    }
    // Un salto de página al final del documento no debe dejar una hoja vacía.
    if (pages.length > 1 && pages[pages.length - 1]!.length === 0) pages.pop()
    return pages
}
