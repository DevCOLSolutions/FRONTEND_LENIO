import { GridDefinition } from "@/types/builderTemplate/grid/grid-definition"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"

const PAGE_DIMENSIONS_MM = {
    a4: {
        width: 210,
        height: 297,
    },
    carta: {
        width: 216,
        height: 279,
    },
    oficio: {
        width: 216,
        height: 330,
    },
    circular: {
        width: 216,
        height: 140,
    },
} as const

export class GridEngine {

    static create(canvas: TemplateCanvas): GridDefinition {

        const page = canvas.page
        const grid = canvas.grid

        const baseDimensions = PAGE_DIMENSIONS_MM[page.tamano] ?? PAGE_DIMENSIONS_MM.carta
        const isLandscape = page.orientacion === "landscape"

        const pageWidthMm = isLandscape ? baseDimensions.height : baseDimensions.width
        const pageHeightMm = isLandscape ? baseDimensions.width : baseDimensions.height

        const usableWidthMm =
            pageWidthMm
            - page.margenes.left
            - page.margenes.right

        const usableHeightMm =
            pageHeightMm
            - page.margenes.top
            - page.margenes.bottom

        const columnWidthMm =
            usableWidthMm / grid.columns

        const totalRows =
            Math.floor(usableHeightMm / grid.rowHeightMm)

        return {

            config: grid,

            pageWidthMm,

            pageHeightMm,

            usableWidthMm,

            usableHeightMm,

            columnWidthMm,

            totalRows,
        }

    }

}