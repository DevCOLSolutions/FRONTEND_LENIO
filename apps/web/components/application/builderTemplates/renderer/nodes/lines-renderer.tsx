import { LinesNode } from "@/types/builderTemplate/template-node"

interface LinesRendererProps {
    node: LinesNode
}

/** Alto de cada renglón o cuadro, en mm. */
const STEP_MM = 8

/** Renglones o cuadrícula para responder a mano al imprimir. */
export default function LinesRenderer({ node }: LinesRendererProps) {
    const { cantidad, estilo } = node.props
    const rows = Math.max(1, Math.round(cantidad || 1))
    const step = `${STEP_MM}mm`

    const background =
        estilo === "cuadriculado"
            ? "linear-gradient(to right, var(--border) 1px, transparent 1px), linear-gradient(to bottom, var(--border) 1px, transparent 1px)"
            : "linear-gradient(to bottom, transparent calc(100% - 1px), var(--border) calc(100% - 1px))"

    return (
        <div
            className="w-full border-t border-l border-border"
            style={{
                height: `calc(${rows} * ${step})`,
                backgroundImage: background,
                backgroundSize: estilo === "cuadriculado" ? `${step} ${step}` : `100% ${step}`,
                borderStyle: estilo === "cuadriculado" ? "solid" : "none",
            }}
        />
    )
}
