import { SignatureNode } from "@/types/builderTemplate/template-node"
import { PenTool } from "lucide-react"

interface SignatureRendererProps {
    node: SignatureNode
}

export default function SignatureRenderer({ node }: SignatureRendererProps) {
    const { firmante, captura, mostrarLinea } = node.props

    const nombreMostrado = firmante.variableNombre
        ? `{{${firmante.variableNombre}}}`
        : firmante.nombre || "Nombre del firmante"

    const cargoMostrado = firmante.variableCargo
        ? `{{${firmante.variableCargo}}}`
        : firmante.cargo

    return (
        <div className="flex flex-col items-center justify-end h-full gap-1.5 w-full px-3 py-1 pb-3">
            {captura.tipo !== "ninguna" && (
                <div className="flex items-center text-[10px] text-muted-foreground/50 mb-1">
                    <PenTool className="size-3 mr-1" />
                    <span>Espacio para firma ({captura.tipo})</span>
                </div>
            )}
            {mostrarLinea && <div className="w-full border-t border-slate-400" />}
            <span className="text-xs font-semibold text-slate-800">{nombreMostrado}</span>
            {cargoMostrado && <span className="text-[10px] text-slate-500">{cargoMostrado}</span>}
        </div>
    )
}