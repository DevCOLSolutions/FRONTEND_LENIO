import { TableNode } from "@/types/builderTemplate/template-node"
import { Plus } from "lucide-react"

interface TableRendererProps {
    node: TableNode
}

export default function TableRenderer({ node }: TableRendererProps) {
    const { columns, mostrarEncabezado, mostrarPie, filasIniciales, permitirAgregarFilas } = node.props

    if (columns.length === 0) {
        return (
            <div className="flex items-center justify-center h-full border border-dashed border-muted-foreground/30 rounded text-xs text-muted-foreground/50">
                Tabla sin columnas — configúrala desde el Inspector
            </div>
        )
    }

    const filas = Array.from({ length: filasIniciales })

    return (
        <table className="w-full border-collapse text-xs">
            {mostrarEncabezado && (
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.id}
                                className="border px-2 py-1 bg-muted/50 text-left font-medium"
                                style={{ width: col.width ? `${col.width}mm` : undefined }}
                            >
                                {col.label}
                            </th>
                        ))}
                    </tr>
                </thead>
            )}
            <tbody>
                {filas.map((_, i) => (
                    <tr key={i}>
                        {columns.map((col) => (
                            <td key={col.id} className="border px-2 py-1 text-muted-foreground/40">
                                &nbsp;
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
            {mostrarPie && (
                <tfoot>
                    <tr>
                        <td colSpan={columns.length} className="border px-2 py-1 text-muted-foreground/50 text-[10px]">
                            {permitirAgregarFilas ? (
                                <span className="flex items-center gap-1">
                                    <Plus className="size-3" /> Permite agregar filas
                                </span>
                            ) : (
                                "Filas fijas"
                            )}
                        </td>
                    </tr>
                </tfoot>
            )}
        </table>
    )
}