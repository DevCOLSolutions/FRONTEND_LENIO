"use client"

import React, { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { useUpdateNodeWeight } from "@/hooks/evaluations/use-evaluation-nodes"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { Loader2, Percent } from "lucide-react"
import { NodeDialogHeader, PercentInput, nodeDialogClass } from "./node-dialog-parts"

interface RebalanceNodeItem {
    id: string
    name: string
    localWeightPercentage?: number
    weightBps?: number
    color?: string | null
    colorHex?: string
}

interface PostDeleteRebalanceDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    deletedNodeName?: string
    /** Eje al que pertenecían, si lo eliminado fue un instrumento */
    parentName?: string
    nodes: RebalanceNodeItem[]
}

interface WeightDraft {
    id: string
    name: string
    color?: string
    weight: number
}

/** Igual que el servidor al eliminar: los que quedan crecen en proporción a lo que pesaban, hasta sumar 100 */
function proportional(nodes: RebalanceNodeItem[]): WeightDraft[] {
    const weights = nodes.map((n) => n.localWeightPercentage ?? (n.weightBps ? n.weightBps / 100 : 0))
    const sum = weights.reduce((total, w) => total + w, 0)
    const scaled = weights.map((w) => Number((sum > 0 ? (w * 100) / sum : 100 / nodes.length).toFixed(2)))
    if (scaled.length > 0) scaled[scaled.length - 1] = Number((100 - scaled.slice(0, -1).reduce((total, w) => total + w, 0)).toFixed(2))
    return nodes.map((n, i) => ({ id: n.id, name: n.name, color: n.colorHex || n.color || undefined, weight: scaled[i]! }))
}

export function PostDeleteRebalanceDialog({ open, onOpenChange, classId, schemeId, deletedNodeName, parentName, nodes = [] }: PostDeleteRebalanceDialogProps) {
    const updateNodeWeight = useUpdateNodeWeight(classId)
    const [drafts, setDrafts] = useState<WeightDraft[]>([])
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (open) setDrafts(proportional(nodes))
    }, [open, nodes])

    const total = Number(drafts.reduce((sum, d) => sum + d.weight, 0).toFixed(2))
    const isSum100 = Math.abs(total - 100) < 0.1
    const canSave = drafts.length > 0 && isSum100 && drafts.every((d) => d.weight > 0)

    const shareEqually = () => {
        const base = Math.floor(100 / drafts.length)
        setDrafts((prev) => prev.map((d, i) => ({ ...d, weight: i === prev.length - 1 ? 100 - base * (prev.length - 1) : base })))
    }

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!schemeId || !canSave) return
        setIsSaving(true)
        try {
            // El servidor exige que sumen exactamente 10000: lo que sobre del redondeo va al mayor
            const bps = drafts.map((d) => Math.round(d.weight * 100))
            const largest = bps.indexOf(Math.max(...bps))
            bps[largest]! += 10000 - bps.reduce((sum, v) => sum + v, 0)
            await updateNodeWeight.mutateAsync({
                schemeId,
                nodeId: drafts[0]!.id,
                payload: { newWeightBps: bps[0]!, siblingWeightAdjustments: drafts.slice(1).map((d, i) => ({ nodeId: d.id, weightBps: bps[i + 1]! })) },
            })
            notify.success("Actualizamos los porcentajes", drafts.map((d) => `${d.name} ${d.weight} %`).join(", "), { icon: <Percent className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err) {
            notify.error("No pudimos guardar los porcentajes", getApiErrorMessage(err, "Intenta de nuevo."))
        } finally {
            setIsSaving(false)
        }
    }

    if (nodes.length <= 1) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${nodeDialogClass} max-h-[calc(100svh-2rem)] sm:max-w-md`}>
                <NodeDialogHeader tag="Estructura de evaluación" title="Ajustar porcentajes" />
                <form onSubmit={handleSave} className="flex min-h-0 flex-1 flex-col gap-4">
                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 py-1">
                        <p className="text-sm text-muted-foreground">
                            Eliminaste {deletedNodeName}. Así quedó repartido {parentName ? `en ${parentName}` : "lo que queda"}; cámbialo si quieres.
                        </p>
                        <ul className="divide-y divide-border">
                            {drafts.map((d) => (
                                <li key={d.id} className="flex items-center gap-3 py-1.5">
                                    <span className="size-2.5 shrink-0 rounded-full bg-primary" style={{ backgroundColor: d.color }} />
                                    <span className="min-w-0 flex-1 text-sm break-words text-foreground">{d.name}</span>
                                    <PercentInput value={d.weight} onChange={(weight) => setDrafts((prev) => prev.map((x) => (x.id === d.id ? { ...x, weight } : x)))} label={`Porcentaje de ${d.name}`} />
                                </li>
                            ))}
                        </ul>
                        <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                            <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={shareEqually}>
                                Repartir por igual
                            </Button>
                            <p className={`text-sm tabular-nums ${isSum100 ? "text-muted-foreground" : "text-destructive"}`} aria-live="polite">
                                {isSum100 ? "Total" : total > 100 ? `Sobra ${Number((total - 100).toFixed(2))} % · Total` : `Falta ${Number((100 - total).toFixed(2))} % · Total`}{" "}
                                <span className="font-medium">{total} %</span>
                            </p>
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
                            Dejar así
                        </Button>
                        <Button type="submit" disabled={isSaving || !canSave}>
                            {isSaving && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
