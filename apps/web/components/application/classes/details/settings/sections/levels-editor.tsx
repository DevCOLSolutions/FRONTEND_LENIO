"use client"

import { Check, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Textarea } from "@workspace/ui/components/textarea"
import type { PerformanceDescriptorDto } from "@/types/gradebook"

export interface EditableLevel {
    name: string
    shortCode?: string
    isPassing: boolean
    colorHex: string
    description?: string
    minScore: string
    maxScore: string
}

interface LevelsEditorProps {
    levels: EditableLevel[]
    step: string
    decimals: number
    onRangeChange: (index: number, patch: Partial<Pick<EditableLevel, "minScore" | "maxScore">>) => void
    periods: { id: string; name: string }[]
    periodId: string
    onPeriodChange: (periodId: string) => void
    /** Descriptores del periodo elegido; vacío mientras cargan. */
    descriptors: PerformanceDescriptorDto[]
    loading: boolean
    onDescriptorChange: (levelName: string, patch: Partial<Pick<PerformanceDescriptorDto, "descriptorText" | "recommendations">>) => void
}

/** Cada nivel con su rango (igual en toda la clase) y su descriptor (propio de cada periodo). */
export function LevelsEditor({ levels, step, decimals, onRangeChange, periods, periodId, onPeriodChange, descriptors, loading, onDescriptorChange }: LevelsEditorProps) {
    if (levels.length === 0) {
        return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta clase no tiene niveles de desempeño configurados.</p>
    }

    return (
        <div className="space-y-4">
            {periods.length > 0 && (
                <SegmentedControl ariaLabel="Periodo" value={periodId} onValueChange={onPeriodChange} options={periods.map((p) => ({ value: p.id, label: p.name }))} />
            )}

            <ul className="space-y-3">
                {levels.map((level, index) => {
                    const descriptor = descriptors.find((d) => d.levelName.toLowerCase() === level.name.toLowerCase())
                    const id = `level-${index}`
                    return (
                        <li key={level.shortCode || level.name} className="space-y-3 rounded-lg border border-border p-4">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="size-2.5 rounded-full" style={{ backgroundColor: level.colorHex }} />
                                    <span className="text-sm font-medium text-foreground">{level.name}</span>
                                    <span className="text-xs text-muted-foreground">{level.isPassing ? "Aprueba" : "No aprueba"}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {(["minScore", "maxScore"] as const).map((field) => (
                                        <Input
                                            key={field}
                                            type="number"
                                            step={step}
                                            aria-label={`${field === "minScore" ? "Mínimo" : "Máximo"} de ${level.name}`}
                                            value={level[field]}
                                            onChange={(e) => onRangeChange(index, { [field]: e.target.value })}
                                            onBlur={() => !isNaN(Number(level[field])) && onRangeChange(index, { [field]: Number(level[field]).toFixed(decimals) })}
                                            className="w-20"
                                        />
                                    ))}
                                </div>
                            </div>

                            {periods.length > 0 && (
                                <div className="space-y-1">
                                    <Textarea
                                        id={id}
                                        aria-label={`Descriptor de ${level.name}`}
                                        value={descriptor?.descriptorText ?? ""}
                                        disabled={loading}
                                        onChange={(e) => onDescriptorChange(level.name, { descriptorText: e.target.value })}
                                        placeholder={loading ? "Cargando…" : "Qué logra el estudiante en este nivel"}
                                        className="min-h-16 resize-y text-sm"
                                    />
                                    <Popover>
                                        <PopoverTrigger asChild>
                                            <Button type="button" variant="ghost" size="sm" disabled={loading} className="h-7 gap-1.5 px-2 text-xs font-normal text-muted-foreground">
                                                {descriptor?.recommendations?.trim() ? <Check className="size-3.5 text-primary" /> : <Plus className="size-3.5" />}
                                                Recomendación
                                            </Button>
                                        </PopoverTrigger>
                                        <PopoverContent align="start" className="w-80 space-y-2 p-3">
                                            <Label htmlFor={`${id}-rec`} className="text-xs text-muted-foreground">
                                                Para mejorar (opcional)
                                            </Label>
                                            <Textarea
                                                id={`${id}-rec`}
                                                value={descriptor?.recommendations ?? ""}
                                                onChange={(e) => onDescriptorChange(level.name, { recommendations: e.target.value })}
                                                placeholder="Acciones de refuerzo sugeridas"
                                                className="min-h-24 resize-none text-sm"
                                            />
                                        </PopoverContent>
                                    </Popover>
                                </div>
                            )}
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
