import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import { MARGENES_DEFAULT, type TemplateMargenes, type OrientacionPagina, type TamanoPagina } from "@/types/builderTemplate/template-page"

export interface PageSetup {
    pageSize?: TamanoPagina
    orientation?: OrientacionPagina
    margins?: TemplateMargenes
}

/** Contenido y hoja de un documento recién creado: una sección vacía en el tamaño y márgenes elegidos. */
export function buildInitialDocument(setup: PageSetup = {}): { root: TemplateNode; canvas: TemplateCanvas } {
    return {
        root: createNode("section"),
        canvas: {
            layout: "flow",
            page: {
                tamano: setup.pageSize ?? "carta",
                orientacion: setup.orientation ?? "portrait",
                margenes: setup.margins ?? MARGENES_DEFAULT,
            },
            grid: { columns: 12, rowHeightMm: GRID_ROW_HEIGHT_MM },
        },
    }
}
