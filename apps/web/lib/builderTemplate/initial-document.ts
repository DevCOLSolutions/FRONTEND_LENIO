import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import type { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import type { TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateKind } from "@/types/builderTemplate/template"
import type { TemplateVariable } from "@/types/builderTemplate/template-variable"
import { buildReportCardRoot, REPORT_CARD_FOOTER } from "@/lib/builderTemplate/report-card/report-card-template"
import { REPORT_CARD_VARIABLES } from "@/lib/builderTemplate/report-card/report-card-variables"
import { MARGENES_DEFAULT, type TemplateMargenes, type OrientacionPagina, type TamanoPagina } from "@/types/builderTemplate/template-page"

export interface PageSetup {
    pageSize?: TamanoPagina
    orientation?: OrientacionPagina
    margins?: TemplateMargenes
}

/** Contenido y hoja de un documento recién creado: el boletín trae la plantilla de Lenio; los demás, una sección vacía. */
export function buildInitialDocument(kind: TemplateKind, setup: PageSetup = {}): { root: TemplateNode; canvas: TemplateCanvas; variables: TemplateVariable[] } {
    const isReportCard = kind === "boletin"
    return {
        root: isReportCard ? buildReportCardRoot() : createNode("section"),
        variables: isReportCard ? REPORT_CARD_VARIABLES : [],
        canvas: {
            layout: "flow",
            page: {
                tamano: setup.pageSize ?? "carta",
                orientacion: setup.orientation ?? "portrait",
                margenes: setup.margins ?? MARGENES_DEFAULT,
                ...(isReportCard && { footer: REPORT_CARD_FOOTER }),
            },
            grid: { columns: 12, rowHeightMm: GRID_ROW_HEIGHT_MM },
        },
    }
}
