interface PointerToGridOptions {
    x: number
    y: number

    columnWidthPx: number
    rowHeightPx: number

    columns: number
}

export function pointerToGrid({
    x,
    y,
    columnWidthPx,
    rowHeightPx,
    columns,
}: PointerToGridOptions) {

    const column = Math.max(
        1,
        Math.min(
            columns,
            Math.floor(x / columnWidthPx) + 1
        )
    )

    const row = Math.max(
        1,
        Math.floor(y / rowHeightPx) + 1
    )

    return {
        row,
        column,
    }
}