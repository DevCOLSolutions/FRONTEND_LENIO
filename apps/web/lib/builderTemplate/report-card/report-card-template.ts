import type { SectionNode, TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateNodeStyle } from "@/types/builderTemplate/node/template-style"
import type { PageBand } from "@/types/builderTemplate/template-page"
import { newCell, newRow } from "@/lib/builderTemplate/flow/flow-tree"
import { createNode } from "@/lib/builderTemplate/template-node-factory"

const text = (value: string, style: TemplateNodeStyle = {}) => createNode("text", { props: { value }, style: { fontSize: 11, ...style } })

const line = { width: 1, color: "#cbd5e1" }
const boxed: TemplateNodeStyle = { borderTop: line, borderRight: line, borderBottom: line, borderLeft: line }

const signature = (firmante: { variableNombre?: string; nombre?: string; cargo: string }) =>
    createNode("signature", { props: { firmante, captura: { tipo: "ninguna" }, mostrarLinea: true }, style: { fontSize: 11, minHeight: 24 } })

const row = (...cells: [TemplateNode, number][]): SectionNode => newRow(cells.map(([node, span]) => newCell([node], span)))

/** La plantilla de boletín de Lenio: lista para usarse, y el colegio cambia lo que quiera. */
export function buildReportCardRoot(): TemplateNode {
    return createNode("section", {
        children: [
            row(
                [createNode("image", { props: { fuente: "escudo", ajuste: "contain", align: "center" }, style: { minHeight: 24 } }), 2],
                [text("<b>{{institucion}}</b><br>NIT {{nit}} · DANE {{dane}}<br><b>Informe académico</b> · {{periodo}} · Año lectivo {{anio}}", { align: "center", verticalAlign: "middle", minHeight: 24, fontSize: 12 }), 10],
            ),
            row(
                [text("<b>Estudiante:</b> {{estudiante}}<br><b>Documento:</b> {{documento}}", boxed), 7],
                [text("<b>Curso:</b> {{curso}}<br><b>Director de curso:</b> {{director}}", boxed), 5],
            ),
            row([createNode("notasPeriodo"), 12]),
            row([text("<b>Observaciones</b>"), 12]),
            row([createNode("lines", { props: { cantidad: 1, estilo: "rayado" } }), 12]),
            row(
                [signature({ variableNombre: "director", cargo: "Director de curso" }), 6],
                [signature({ nombre: "Nombre de quien ocupa la rectoría", cargo: "Rectoría" }), 6],
            ),
        ],
    })
}

export const REPORT_CARD_FOOTER: PageBand = { enabled: true, left: "{{institucion}}", center: "", right: "Página {{pagina}} de {{paginas}}" }
