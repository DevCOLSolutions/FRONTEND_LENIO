// lib/builderTemplate/grid-occupancy.ts

export interface GridPlacementRequest {
    preferredRow: number
    preferredColumn: number

    rowSpan: number
    colSpan: number
}

export interface GridPlacementResult {
    row: number
    column: number
}

export class GridOccupancy {

    private occupied = new Set<string>()

    constructor(
        private readonly columns: number
    ) { }

    private key(
        row: number,
        column: number
    ): string {
        return `${row}:${column}`
    }

    isOccupied(
        row: number,
        column: number
    ): boolean {

        return this.occupied.has(
            this.key(row, column)
        )

    }

    occupy(
        row: number,
        column: number,
        rowSpan: number,
        colSpan: number
    ): void {

        for (let r = row; r < row + rowSpan; r++) {

            for (let c = column; c < column + colSpan; c++) {

                this.occupied.add(
                    this.key(r, c)
                )

            }

        }

    }

    canPlace(
        row: number,
        column: number,
        rowSpan: number,
        colSpan: number
    ): boolean {

        if (column < 1) {
            return false
        }

        if (column + colSpan - 1 > this.columns) {
            return false
        }

        if (row < 1) {
            return false
        }

        for (let r = row; r < row + rowSpan; r++) {

            for (let c = column; c < column + colSpan; c++) {

                if (this.isOccupied(r, c)) {
                    return false
                }

            }

        }

        return true

    }

    placeNode(
        request: GridPlacementRequest
    ): GridPlacementResult {

        const {
            preferredRow,
            preferredColumn,
            rowSpan,
            colSpan,
        } = request

        // Intentar respetar la posición deseada

        if (
            this.canPlace(
                preferredRow,
                preferredColumn,
                rowSpan,
                colSpan
            )
        ) {

            this.occupy(
                preferredRow,
                preferredColumn,
                rowSpan,
                colSpan
            )

            return {
                row: preferredRow,
                column: preferredColumn,
            }

        }

        // Si no cabe, buscar automáticamente otro espacio

        const position = this.findNextAvailable(
            rowSpan,
            colSpan
        )

        this.occupy(
            position.row,
            position.column,
            rowSpan,
            colSpan
        )

        return position

    }

    private findNextAvailable(
        rowSpan: number,
        colSpan: number
    ): GridPlacementResult {

        let row = 1

        while (true) {

            for (
                let column = 1;
                column <= this.columns;
                column++
            ) {

                if (
                    this.canPlace(
                        row,
                        column,
                        rowSpan,
                        colSpan
                    )
                ) {

                    return {
                        row,
                        column,
                    }

                }

            }

            row++

        }

    }

}