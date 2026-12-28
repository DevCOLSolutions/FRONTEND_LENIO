import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { SignatureNode } from "@/types/builderTemplate/template-node"
import { PenTool } from "lucide-react"
import { resolveVariables, useFill } from "../fill-context"

interface SignatureRendererProps {
    node: SignatureNode
}

export default function SignatureRenderer({ node }: SignatureRendererProps) {
    const { firmante, captura, mostrarLinea } = node.props
    const fill = useFill()
    const fontSize = node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE
    const editable = Boolean(fill) && !fill?.readOnly && captura.tipo !== "ninguna"

    const nombreMostrado = firmante.variableNombre
        ? fill
            ? resolveVariables(`{{${firmante.variableNombre}}}`, fill.variables)
            : `{{${firmante.variableNombre}}}`
        : firmante.nombre || "Nombre del firmante"

    const cargoMostrado = firmante.variableCargo
        ? fill
            ? resolveVariables(`{{${firmante.variableCargo}}}`, fill.variables)
            : `{{${firmante.variableCargo}}}`
        : firmante.cargo

    return (
        <div style={{ fontSize: fontSizeCss(fontSize) }} className="flex flex-col items-center justify-end h-full gap-1.5 w-full px-3 py-1 pb-3">
            {captura.tipo !== "ninguna" &&
                (fill ? (
                    <input
                        type="text"
                        readOnly={!editable}
                        value={String(fill.values[node.id] ?? "")}
                        onChange={editable ? (e) => fill.setValue(node.id, e.target.value) : undefined}
                        placeholder={editable ? "Escribe tu nombre para firmar" : undefined}
                        className="mb-1 w-full bg-transparent text-center font-serif italic text-slate-800 outline-none placeholder:text-xs placeholder:not-italic placeholder:text-muted-foreground/50 print:placeholder:text-transparent"
                    />
                ) : (
                    <div className="flex items-center text-[10px] text-muted-foreground/50 mb-1">
                        <PenTool className="size-3 mr-1" />
                        <span>Espacio para firma ({captura.tipo})</span>
                    </div>
                ))}
            {mostrarLinea && <div className="w-full border-t border-slate-400" />}
            <span className="font-semibold text-slate-800">{nombreMostrado}</span>
            {cargoMostrado && <span className="text-slate-500">{cargoMostrado}</span>}
        </div>
    )
}