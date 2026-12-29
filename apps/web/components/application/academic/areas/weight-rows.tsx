"use client"

import type { ReactNode } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { formatPercent, splitEvenly, total, type DraftWeight } from "@/lib/academic/area-evaluation"

const MAX_ROWS = 12

interface WeightRowsProps<T extends DraftWeight> {
    rows: T[]
    onChange: (rows: T[]) => void
    newRow: () => T
    addLabel: string
    /** Qué es cada fila, para quien usa lector de pantalla: «eje» o «instrumento». */
    noun: string
    placeholder: string
    /** Lo que va debajo de cada fila. */
    renderBelow?: (row: T, update: (patch: Partial<T>) => void) => ReactNode
}

/** Filas de nombre y porcentaje que deben sumar 100. */
export function WeightRows<T extends DraftWeight>({ rows, onChange, newRow, addLabel, noun, placeholder, renderBelow }: WeightRowsProps<T>) {
    const sum = total(rows)
    const update = (key: string, patch: Partial<T>) => onChange(rows.map((r) => (r.key === key ? { ...r, ...patch } : r)))

    return (
        <div className="space-y-2">
            {rows.map((row, index) => (
                <div key={row.key} className="space-y-2">
                    <div className="flex items-center gap-2">
                        <Input
                            value={row.name}
                            maxLength={150}
                            placeholder={placeholder}
                            aria-label={`Nombre del ${noun} ${index + 1}`}
                            className="min-w-0 flex-1"
                            onChange={(e) => update(row.key, { name: e.target.value } as Partial<T>)}
                        />
                        <div className="relative w-24 shrink-0">
                            <Input
                                value={row.weight}
                                inputMode="decimal"
                                maxLength={6}
                                aria-label={`Porcentaje del ${noun} ${index + 1}`}
                                className="pr-7 text-right tabular-nums"
                                onChange={(e) => update(row.key, { weight: e.target.value } as Partial<T>)}
                            />
                            <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                        </div>
                        <Button type="button" variant="ghost" size="icon" className="shrink-0 text-muted-foreground" aria-label={`Quitar ${noun} ${row.name || index + 1}`} onClick={() => onChange(rows.filter((r) => r.key !== row.key))}>
                            <Trash2 className="size-4" />
                        </Button>
                    </div>
                    {renderBelow?.(row, (patch) => update(row.key, patch))}
                </div>
            ))}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Button type="button" variant="ghost" size="sm" disabled={rows.length >= MAX_ROWS} onClick={() => onChange([...rows, newRow()])}>
                    <Plus className="size-4" />
                    {addLabel}
                </Button>
                {rows.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => onChange(splitEvenly(rows))}>
                        Repartir por igual
                    </Button>
                )}
                {rows.length > 0 && <span className={cn("ml-auto text-xs tabular-nums", sum === 100 ? "text-muted-foreground" : "font-medium text-destructive")}>Suma {formatPercent(sum)}</span>}
            </div>
        </div>
    )
}
