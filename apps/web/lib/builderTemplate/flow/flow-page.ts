import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { GridEngine } from "@/types/builderTemplate/grid/grid-engine"

export const MM_TO_PX = 96 / 25.4
export const HEADER_HEIGHT_MM = 14
export const FOOTER_HEIGHT_MM = 10

export interface PageGeometry {
    widthMm: number
    heightMm: number
    usableWidthMm: number
    headerMm: number
    footerMm: number
    /** Alto disponible para las filas, ya sin encabezado ni pie. */
    bodyHeightMm: number
}

export function pageGeometry(canvas: TemplateCanvas): PageGeometry {
    const grid = GridEngine.create(canvas)
    const headerMm = canvas.page.header?.enabled ? HEADER_HEIGHT_MM : 0
    const footerMm = canvas.page.footer?.enabled ? FOOTER_HEIGHT_MM : 0
    return {
        widthMm: grid.pageWidthMm,
        heightMm: grid.pageHeightMm,
        usableWidthMm: grid.usableWidthMm,
        headerMm,
        footerMm,
        bodyHeightMm: grid.usableHeightMm - headerMm - footerMm,
    }
}
