import { DEFAULT_BLOCK_FONT_SIZE, fontSizeCss } from "@/lib/builderTemplate/block-defaults"
import { TableNode } from "@/types/builderTemplate/template-node"
import { Plus } from "lucide-react"
import { parseTableRows, useFill } from "../fill-context"

interface TableRendererProps {
    node: TableNode
}

export default function TableRenderer({ node }: TableRendererProps) {
    const { columns, mostrarEncabezado, mostrarPie, filasIniciales, permitirAgregarFilas } = node.props
    const fill = useFill()
    const editable = Boolean(fill) && !fill?.readOnly

    if (columns.length === 0) {
        return (
            <div className="flex items-center justify-center h-full border border-dashed border-muted-foreground/30 rounded text-xs text-muted-foreground/50">
                Tabla sin columnas — configúrala desde el Inspector
            </div>
        )
    }

    const savedRows = fill ? parseTableRows(fill.values[node.id]) : null
    const rows: string[][] =
        savedRows ?? Array.from({ length: filasIniciales }, () => columns.map(() => ""))

    const save = (next: string[][]) => fill?.setValue(node.id, JSON.stringify(next))
    const setCell = (rowIndex: number, colIndex: number, text: string) => {
        const next = rows.map((row) => [...row])
        const row = next[rowIndex] ?? columns.map(() => "")
        row[colIndex] = text
        next[rowIndex] = row
        save(next)
    }

    // Los anchos son proporciones: la tabla siempre cabe en su columna, sea cual sea el ancho que se le dé al bloque.
    const totalWidth = columns.reduce((sum, col) => sum + (col.width || 1), 0)

    return (
        <table style={{ fontSize: fontSizeCss(node.style.fontSize ?? DEFAULT_BLOCK_FONT_SIZE) }} className="w-full table-fixed border-collapse">
            <colgroup>
                {columns.map((col) => (
                    <col key={col.id} style={{ width: `${((col.width || 1) / totalWidth) * 100}%` }} />
                ))}
            </colgroup>
            {mostrarEncabezado && (
                <thead>
                    <tr>
                        {columns.map((col) => (
                            <th
                                key={col.id}
                                className="border px-2 py-1 bg-muted/50 text-left font-medium break-words"
                            >
                                {col.label}
                            </th>
                        ))}
                    </tr>
                </thead>
            )}
            <tbody>
                {rows.map((row, i) => (
                    <tr key={i}>
                        {columns.map((col, c) => (
                            <td key={col.id} className="border p-0 text-muted-foreground/40">
                                {fill ? (
                                    <textarea
                                        rows={1}
                                        readOnly={!editable}
                                        value={row[c] ?? ""}
                                        onChange={(e) => setCell(i, c, e.target.value)}
                                        // Crece con lo que se escribe: una celda de una sola línea cortaba el texto
                                        className="block field-sizing-content h-full w-full resize-none bg-transparent px-2 py-1 text-foreground outline-none focus:bg-primary/5"
                                    />
                                ) : (
                                    <span className="block px-2 py-1">&nbsp;</span>
                                )}
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
            {(fill ? editable && permitirAgregarFilas : mostrarPie) && (
                <tfoot>
                    <tr>
                        <td colSpan={columns.length} className="border px-2 py-1 text-muted-foreground/50 text-[10px]">
                            {fill ? (
                                <button
                                    type="button"
                                    onClick={() => save([...rows, columns.map(() => "")])}
                                    className="flex items-center gap-1 text-primary hover:underline print:hidden"
                                >
                                    <Plus className="size-3" /> Agregar fila
                                </button>
                            ) : permitirAgregarFilas ? (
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
