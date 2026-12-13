"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { Label } from "@workspace/ui/components/label"
import { useUpdateNodeWeight } from "@/hooks/evaluations/use-evaluation-nodes"
import { sileo } from "sileo"
import {
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    Equal,
    FolderTree,
    Layers,
    Sliders,
    ArrowRight,
    Loader2,
    Check,
} from "lucide-react"

interface RebalanceNodeItem {
    id: string
    name: string
    localWeightPercentage?: number
    weightBps?: number
}

interface PostDeleteRebalanceDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    deletedNodeName?: string
    parentName?: string
    nodes: RebalanceNodeItem[]
}

interface WeightDraft {
    id: string
    name: string
    weightPercentage: number
}

export function PostDeleteRebalanceDialog({
    open,
    onOpenChange,
    classId,
    schemeId,
    deletedNodeName,
    parentName,
    nodes = [],
}: PostDeleteRebalanceDialogProps) {
    const updateNodeWeight = useUpdateNodeWeight(classId)

    const [drafts, setDrafts] = useState<WeightDraft[]>([])
    const [isSaving, setIsSaving] = useState(false)

    // Inicializar borrador con los nodos restantes
    useEffect(() => {
        if (open && nodes.length > 0) {
            const count = nodes.length
            const basePct = Math.floor(100 / count)
            const remainder = Number((100 - basePct * count).toFixed(2))

            const initialDrafts: WeightDraft[] = nodes.map((n, idx) => {
                const currentPct =
                    n.localWeightPercentage !== undefined && n.localWeightPercentage > 0
                        ? n.localWeightPercentage
                        : n.weightBps
                            ? n.weightBps / 100
                            : idx === count - 1
                                ? basePct + remainder
                                : basePct

                return {
                    id: n.id,
                    name: n.name,
                    weightPercentage: Number(currentPct.toFixed(1)),
                }
            })

            // Si la suma no da 100% de entrada, repartir equitativamente
            const initialSum = initialDrafts.reduce((acc, curr) => acc + curr.weightPercentage, 0)
            if (Math.abs(initialSum - 100) > 0.5) {
                const autoEquitable = initialDrafts.map((item, idx) => ({
                    ...item,
                    weightPercentage: idx === count - 1 ? basePct + remainder : basePct,
                }))
                setDrafts(autoEquitable)
            } else {
                setDrafts(initialDrafts)
            }
        }
    }, [open, nodes])

    const handleWeightChange = (id: string, val: number) => {
        setDrafts((prev) =>
            prev.map((d) => (d.id === id ? { ...d, weightPercentage: val } : d))
        )
    }

    const handleDistributeEqually = () => {
        if (drafts.length === 0) return
        const count = drafts.length
        const base = Math.floor(100 / count)
        const remainder = Number((100 - base * count).toFixed(2))

        setDrafts((prev) =>
            prev.map((d, idx) => ({
                ...d,
                weightPercentage: idx === count - 1 ? base + remainder : base,
            }))
        )

        sileo.info({
            title: "Distribución equitativa",
            description: `Se distribuyó el 100% en partes iguales entre los ${count} elementos.`,
            fill: "black",
            styles: {
                title: "text-white!",
                description: "text-white/75!",
            },
        })
    }

    const totalSum = useMemo(() => {
        const sum = drafts.reduce((acc, curr) => acc + (Number(curr.weightPercentage) || 0), 0)
        return Number(sum.toFixed(2))
    }, [drafts])

    const isSum100 = Math.abs(totalSum - 100) < 0.1
    const isSumOver = totalSum > 100.05
    const isSumUnder = totalSum < 99.95

    const handleSaveWeights = async () => {
        if (!schemeId || drafts.length === 0) return

        if (!isSum100) {
            sileo.error({
                title: "Distribución inválida",
                description: `Los porcentajes deben sumar exactamente 100.0%. Actualmente suman ${totalSum}%.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        setIsSaving(true)

        try {
            const first = drafts[0]!
            const firstBps = Math.round(first.weightPercentage * 100)

            const siblingsAdjustments = drafts.slice(1).map((w, idx) => {
                const isLast = idx === drafts.slice(1).length - 1
                const bps = isLast
                    ? Math.max(1, 10000 - firstBps - drafts.slice(1, -1).reduce((acc, x) => acc + Math.round(x.weightPercentage * 100), 0))
                    : Math.round(w.weightPercentage * 100)

                return {
                    nodeId: w.id,
                    weightBps: bps,
                }
            })

            await updateNodeWeight.mutateAsync({
                schemeId,
                nodeId: first.id,
                payload: {
                    newWeightBps: firstBps,
                    siblingWeightAdjustments: siblingsAdjustments,
                },
            })

            sileo.success({
                title: "Porcentajes actualizados",
                description: `Se reajustaron los pesos de los ${drafts.length} elementos al 100.0% con éxito.`, fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[PostDeleteRebalance Error]", err)
            sileo.error({
                title: "Error al guardar porcentajes",
                description: err?.message || "No se pudieron actualizar los pesos.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } finally {
            setIsSaving(false)
        }
    }

    if (nodes.length <= 1) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg shadow-2xl">
                <DialogHeader className="">

                    <DialogTitle className="">
                        ¿Quieres reajustar los pesos porcentuales?
                    </DialogTitle>
                    <DialogDescription className="">
                        Observamos que eliminaste{" "}
                        <span className="">
                            "{deletedNodeName || "un elemento"}"
                        </span>
                        . Aquí puedes personalizar los porcentajes de los {drafts.length} elementos restantes para que sumen el 100%.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3.5 pt-1">
                    {/* ENCABEZADO DE HERMANOS */}
                    <div className="flex items-center justify-between">
                        <Label className="">
                            {parentName ? `Elementos en "${parentName}"` : "Elementos restantes"}
                        </Label>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleDistributeEqually}
                            className="h-7 text-[11px]  cursor-pointer gap-1"
                        >
                            <Equal className="size-3" />
                            <span>Repartir igual</span>
                        </Button>
                    </div>

                    {/* LISTA DE NODOS CON INPUTS */}
                    <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                        {drafts.map((item) => (
                            <div
                                key={item.id}
                                className="flex items-center justify-between gap-3 p-2.5 bg-muted rounded-lg border border-slate-200/80 dark:border-slate-800"
                            >
                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <FolderTree className="size-3.5  shrink-0" />
                                    <span
                                        className="text-xs  truncate"
                                        title={item.name}
                                    >
                                        {item.name}
                                    </span>
                                </div>

                                <div className="flex items-center gap-1.5 shrink-0">
                                    <Input
                                        type="number"
                                        step="1"
                                        min="1"
                                        max="100"
                                        value={item.weightPercentage}
                                        onChange={(e) =>
                                            handleWeightChange(item.id, Number(e.target.value))
                                        }
                                        className="rounded-lg bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700"
                                    />
                                    <span className="text-xs font-black text-slate-500">%</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* BARRA DE VALIDACIÓN 100% */}
                    <div
                        className={`p-2.5 rounded-lg border flex items-center justify-between text-xs ${isSum100
                            ? "bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
                            : isSumOver
                                ? "bg-red-50 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
                                : "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200"
                            }`}
                    >
                        <div className="flex items-center gap-2">
                            {isSum100 ? (
                                <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400" />
                            ) : (
                                <AlertTriangle
                                    className={`size-4 ${isSumOver ? "text-red-600" : "text-amber-600"
                                        }`}
                                />
                            )}
                            <span>
                                {isSum100
                                    ? "Suma exacta: 100.0%"
                                    : isSumOver
                                        ? `Excede el 100% (${totalSum}%)`
                                        : `Faltan ${Number((100 - totalSum).toFixed(1))}% (${totalSum}%)`}
                            </span>
                        </div>

                        <Badge
                            className={`text-[10px]  px-2 py-0.5 rounded-lg ${isSum100
                                ? "bg-emerald-600 text-white"
                                : isSumOver
                                    ? "bg-red-600 text-white"
                                    : "bg-amber-600 text-white"
                                }`}
                        >
                            {totalSum}%
                        </Badge>
                    </div>
                </div>

                <DialogFooter className="pt-3 gap-2 flex-col sm:flex-row">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                        disabled={isSaving}
                        className=""
                    >
                        Conservar así y cerrar
                    </Button>
                    <Button
                        type="button"
                        onClick={handleSaveWeights}
                        disabled={isSaving || !isSum100}
                        className="bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white cursor-pointer disabled:opacity-50"
                    >
                        {isSaving ? (
                            <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Guardando...</span>
                            </>
                        ) : (
                            <>
                                <Check className="size-3.5" />
                                <span>Guardar Porcentajes</span>
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
