"use client"

import React from "react"
import { CodigoNumeracionProps, CodigoSegmento } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Button } from "@workspace/ui/components/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Plus, Trash2, ArrowUp, ArrowDown, Hash, Type, Sparkles } from "lucide-react"
import { nanoid } from "nanoid"
import { useWorkspaceDocumentSettingsStore } from "@/store/workspace-document-settings-store"

interface CodigoNumeracionFieldsProps {
    props: CodigoNumeracionProps
    onChange: (props: Partial<CodigoNumeracionProps>) => void
}

function formatCounter(num: number, padding?: number): string {
    if (!padding || padding <= 1) return String(num)
    return String(num).padStart(padding, "0")
}

export default function CodigoNumeracionFields({ props, onChange }: CodigoNumeracionFieldsProps) {
    const wsSettings = useWorkspaceDocumentSettingsStore((s) => s.settings.numeracion)
    const segmentos = props.segmentos ?? []
    const separador = props.separador ?? "-"
    const inicio = props.inicio ?? 1
    const rellenoCeros = props.rellenoCeros ?? 0
    const autoAsignar = props.autoAsignar ?? true
    const valorManual = props.valorManual ?? ""

    // Calcular preview en tiempo real
    const previewCounter = formatCounter(inicio, rellenoCeros)
    const previewCode = segmentos
        .map((seg) => (seg.type === "fijo" ? seg.value : previewCounter))
        .join(separador)

    // Handlers para segmentos
    const handleUpdateSegmentValue = (id: string, value: string) => {
        const nuevos = segmentos.map((seg) => (seg.id === id ? { ...seg, value } : seg))
        onChange({ segmentos: nuevos })
    }

    const handleAddSegment = (type: "fijo" | "contador") => {
        const nuevo: CodigoSegmento = {
            id: `seg-${nanoid(6)}`,
            type,
            value: type === "fijo" ? "COD" : "",
        }
        onChange({ segmentos: [...segmentos, nuevo] })
    }

    const handleDeleteSegment = (id: string) => {
        if (segmentos.length <= 1) return
        onChange({ segmentos: segmentos.filter((s) => s.id !== id) })
    }

    const handleMoveSegment = (index: number, direction: "up" | "down") => {
        const targetIndex = direction === "up" ? index - 1 : index + 1
        if (targetIndex < 0 || targetIndex >= segmentos.length) return
        const copia = [...segmentos]
        const temp = copia[index]!
        copia[index] = copia[targetIndex]!
        copia[targetIndex] = temp
        onChange({ segmentos: copia })
    }

    const handleApplyWorkspaceRule = () => {
        const currentYear = new Date().getFullYear()
        const anioStr = wsSettings.formatoAnio === "YY" ? String(currentYear).slice(-2) : String(currentYear)
        
        const nuevosSegmentos: CodigoSegmento[] = [
            { id: `seg-${nanoid(6)}`, type: "fijo", value: wsSettings.prefijoDefecto || "ACT" }
        ]

        if (wsSettings.incluirAnio) {
            nuevosSegmentos.push({ id: `seg-${nanoid(6)}`, type: "fijo", value: anioStr })
        }

        nuevosSegmentos.push({ id: `seg-${nanoid(6)}`, type: "contador", value: "" })

        onChange({
            segmentos: nuevosSegmentos,
            separador: wsSettings.separador || "-",
            inicio: wsSettings.siguienteConsecutivo || 1,
            rellenoCeros: wsSettings.digitosConsecutivo || 3,
            autoAsignar: true,
        })
    }

    const hasCounterSegment = segmentos.some((s) => s.type === "contador")

    return (
        <div className="flex flex-col gap-4">
            {/* Live Preview Card */}
            <div className="flex flex-col gap-1.5 p-2.5 rounded-lg border bg-muted/30">
                <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase font-semibold text-muted-foreground tracking-wider">
                        Vista previa del código
                    </span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-mono font-medium bg-primary/10 text-primary">
                        {autoAsignar ? "Auto-incremental" : "Manual"}
                    </span>
                </div>
                <div className="flex items-center justify-center p-2 rounded border border-primary/20 bg-background shadow-2xs">
                    <span className="text-base font-mono font-bold tracking-wider text-foreground">
                        {previewCode || <span className="text-muted-foreground text-xs italic">Sin segmentos</span>}
                    </span>
                </div>

                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleApplyWorkspaceRule}
                    className="w-full h-7 text-[11px] gap-1.5 border-primary/30 text-primary hover:bg-primary/10 hover:border-primary cursor-pointer mt-1"
                >
                    <Sparkles className="size-3" />
                    <span>Usar regla oficial del Workspace</span>
                </Button>
            </div>

            {/* Segmentos del código */}
            <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <Label className="text-xs font-semibold">Partes del código</Label>
                    <span className="text-[10px] text-muted-foreground">{segmentos.length} partes</span>
                </div>

                <div className="flex flex-col gap-1.5">
                    {segmentos.map((seg, idx) => (
                        <div
                            key={seg.id || idx}
                            className="flex items-center gap-1.5 p-1.5 rounded-md border bg-background hover:border-slate-300 transition-colors"
                        >
                            <span className="text-[10px] font-mono text-muted-foreground w-4 text-center shrink-0">
                                {idx + 1}
                            </span>

                            {seg.type === "fijo" ? (
                                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                    <span className="p-1 rounded bg-muted text-muted-foreground shrink-0" title="Texto fijo">
                                        <Type className="size-3" />
                                    </span>
                                    <Input
                                        value={seg.value}
                                        onChange={(e) => handleUpdateSegmentValue(seg.id, e.target.value.toUpperCase())}
                                        placeholder="Ej: ISN"
                                        className="font-mono uppercase"
                                    />
                                </div>
                            ) : (
                                <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                    <span className="p-1 rounded bg-primary/10 text-primary shrink-0" title="Contador secuencial">
                                        <Hash className="size-3" />
                                    </span>
                                    <div className="flex items-center justify-between flex-1 px-2 h-7 rounded border border-dashed border-primary/30 bg-primary/5 text-xs font-mono text-primary font-semibold">
                                        <span>{`{NÚMERO SECUENCIAL}`}</span>
                                        <span className="text-[10px] opacity-75">{previewCounter}</span>
                                    </div>
                                </div>
                            )}

                            {/* Controles mover y borrar */}
                            <div className="flex items-center gap-0.5 shrink-0">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-6 text-muted-foreground hover:text-foreground"
                                    disabled={idx === 0}
                                    onClick={() => handleMoveSegment(idx, "up")}
                                    title="Mover arriba"
                                >
                                    <ArrowUp className="size-3" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-6 text-muted-foreground hover:text-foreground"
                                    disabled={idx === segmentos.length - 1}
                                    onClick={() => handleMoveSegment(idx, "down")}
                                    title="Mover abajo"
                                >
                                    <ArrowDown className="size-3" />
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className="size-6 text-muted-foreground hover:text-red-600 disabled:opacity-30"
                                    disabled={segmentos.length <= 1}
                                    onClick={() => handleDeleteSegment(seg.id)}
                                    title="Eliminar parte"
                                >
                                    <Trash2 className="size-3" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Botones para agregar parte */}
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddSegment("fijo")}
                        className="h-7 text-xs gap-1 hover:bg-muted"
                    >
                        <Plus className="size-3" />
                        Texto fijo
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handleAddSegment("contador")}
                        disabled={hasCounterSegment}
                        className="h-7 text-xs gap-1 hover:bg-muted disabled:opacity-40"
                        title={hasCounterSegment ? "Solo se permite un contador secuencial por código" : "Agregar contador secuencial"}
                    >
                        <Plus className="size-3" />
                        Contador
                    </Button>
                </div>
            </div>

            {/* Separador */}
            <div className="flex flex-col gap-1">
                <Label className="text-xs">Separador entre partes</Label>
                <Select
                    value={separador}
                    onValueChange={(val) => onChange({ separador: val })}
                >
                    <SelectTrigger className="font-mono">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="-">Guion ( - )</SelectItem>
                        <SelectItem value="/">Barra ( / )</SelectItem>
                        <SelectItem value=".">Punto ( . )</SelectItem>
                        <SelectItem value="_">Guion bajo ( _ )</SelectItem>
                        <SelectItem value=" ">Espacio ( )</SelectItem>
                        <SelectItem value="">Sin separador (Ninguno)</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Configuración del contador */}
            {hasCounterSegment && (
                <div className="flex flex-col gap-3 p-2.5 rounded-lg border bg-muted/20">
                    <div className="flex items-center gap-1.5">
                        <Hash className="size-3.5 text-primary" />
                        <Label className="text-xs font-semibold text-foreground">Configuración del número secuencial</Label>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col gap-1">
                            <Label className="text-xs text-muted-foreground">Empieza en</Label>
                            <Input
                                type="number"
                                min={1}
                                value={inicio}
                                onChange={(e) => onChange({ inicio: Math.max(1, parseInt(e.target.value) || 1) })}
                                className="font-mono"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <Label className="text-xs text-muted-foreground">Formato de ceros</Label>
                            <Select
                                value={String(rellenoCeros)}
                                onValueChange={(val) => onChange({ rellenoCeros: parseInt(val) })}
                            >
                                <SelectTrigger className="font-mono">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">1 (Sin ceros)</SelectItem>
                                    <SelectItem value="2">01 (2 dígitos)</SelectItem>
                                    <SelectItem value="3">001 (3 dígitos)</SelectItem>
                                    <SelectItem value="4">0001 (4 dígitos)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    <div className="flex items-center justify-between pt-1 border-t">
                        <div className="flex flex-col">
                            <Label className="text-xs">Asignación automática</Label>
                            <span className="text-[10px] text-muted-foreground">
                                El sistema incrementa el número secuencialmente
                            </span>
                        </div>
                        <Switch
                            checked={autoAsignar}
                            onCheckedChange={(checked) => onChange({ autoAsignar: checked })}
                        />
                    </div>

                    {!autoAsignar && (
                        <div className="flex flex-col gap-1 pt-1">
                            <Label className="text-xs">Valor manual predeterminado</Label>
                            <Input
                                value={valorManual}
                                onChange={(e) => onChange({ valorManual: e.target.value })}
                                placeholder="Ej: ISN-EM-001"
                                className="font-mono"
                            />
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
