"use client"

import { Input } from "@workspace/ui/components/input"
import { levelTops } from "@/lib/scale-levels"

export interface EditableLevel {
    name: string
    shortCode?: string
    isPassing: boolean
    colorHex: string
    description?: string
    /** Desde qué nota empieza. */
    from: string
}

interface LevelsEditorProps {
    levels: EditableLevel[]
    min: number
    max: number
    decimals: number
    onChange: (index: number, from: string) => void
}

/** Niveles de la escala: se escribe desde dónde empieza cada uno y se ve cómo queda repartida. */
export function LevelsEditor({ levels, min, max, decimals, onChange }: LevelsEditorProps) {
    const froms = levels.map((l, i) => (i === 0 ? min : Number(l.from)))
    const tops = levelTops(froms, max, decimals)
    const show = (n: number) => (Number.isFinite(n) ? n.toFixed(decimals).replace(".", ",") : "–")
    const width = (i: number) => Math.max(0, (froms[i + 1] ?? max) - froms[i]!) || 0

    return (
        <section className="space-y-3">
            <h3 className="text-sm font-medium text-foreground">Niveles de desempeño</h3>

            <div className="flex h-2 gap-0.5 overflow-hidden rounded-full bg-muted" aria-hidden>
                {levels.map((l, i) => (
                    <span key={l.name} style={{ backgroundColor: l.colorHex, flexGrow: width(i), flexBasis: 0 }} />
                ))}
            </div>

            <div className="rounded-lg border border-border">
                <div className="grid grid-cols-[minmax(0,1fr)_6rem_4rem] gap-3 border-b border-border px-4 py-2 text-xs text-muted-foreground">
                    <span>Nivel</span>
                    <span>Desde</span>
                    <span>Hasta</span>
                </div>
                <ul className="divide-y divide-border">
                    {levels.map((l, i) => (
                        <li key={l.shortCode || l.name} className="grid grid-cols-[minmax(0,1fr)_6rem_4rem] min-h-13 items-center gap-3 px-4 py-2">
                            <span className="flex min-w-0 items-center gap-2">
                                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: l.colorHex }} />
                                <span className="truncate text-sm font-medium text-foreground">{l.name}</span>
                                <span className="truncate text-xs text-muted-foreground">{l.isPassing ? "Aprueba" : "No aprueba"}</span>
                            </span>
                            {/* El primer nivel empieza en la nota mínima: no hay nada que escribir */}
                            {i === 0 ? (
                                <span />
                            ) : (
                                <Input
                                    type="number"
                                    step={1 / 10 ** decimals}
                                    aria-label={`Desde qué nota empieza ${l.name}`}
                                    value={l.from}
                                    onChange={(e) => onChange(i, e.target.value)}
                                    onBlur={() => l.from !== "" && !isNaN(Number(l.from)) && onChange(i, Number(l.from).toFixed(decimals))}
                                />
                            )}
                            <span className="text-sm text-muted-foreground tabular-nums">{show(tops[i]!)}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}
