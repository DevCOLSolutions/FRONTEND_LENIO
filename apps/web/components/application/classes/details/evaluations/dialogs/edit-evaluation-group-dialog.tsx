"use client"

import React, { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { Alert, AlertDescription } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Loader2, TriangleAlert } from "lucide-react"
import { lenioPalette } from "@/lib/palette"
import { GradebookCellEntry, GradebookColumn } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { useUpdateEvaluationNode, useUpdateNodeWeight } from "@/hooks/evaluations/use-evaluation-nodes"
import { EjeIcon, InstrumentoIcon } from "../evaluation-icons"
import { countNodeGrades } from "./count-node-grades"
import { ColorDot, NodeDialogHeader, PercentInput, nodeDialogClass, nodeHelp } from "./node-dialog-parts"

interface EditEvaluationGroupDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    group: GradebookColumn | null
    columns?: GradebookColumn[]
    grades?: GradebookCellEntry[]
    schemeId?: string
    classId?: string
    onSave?: (updatedGroup: { id: string; name: string; colorHex?: string; paletteId?: string }) => void
}

interface NodeDraft {
    node: GradebookColumn
    name: string
    color: string
    weight: number
}

const currentWeight = (node: GradebookColumn) => Number((node.localWeightPercentage ?? (node.weightBps ? node.weightBps / 100 : 0)).toFixed(2))
const currentColor = (node: GradebookColumn) => node.colorHex || node.color || lenioPalette[0]!.hex

/** Se editan juntos todos los del mismo nivel: cambiar el porcentaje de uno obliga a ajustar los demás */
export function EditEvaluationGroupDialog({ open, onOpenChange, group, columns = [], grades = [], schemeId, classId, onSave }: EditEvaluationGroupDialogProps) {
    const updateNode = useUpdateEvaluationNode(classId)
    const updateWeight = useUpdateNodeWeight(classId)
    const [drafts, setDrafts] = useState<NodeDraft[]>([])
    const [isSaving, setIsSaving] = useState(false)

    useEffect(() => {
        if (!open || !group) return
        const siblings = columns.filter((c) => c.type === "Group" && (c.parentId || null) === (group.parentId || null))
        setDrafts(siblings.map((node) => ({ node, name: node.name, color: currentColor(node), weight: currentWeight(node) })))
        // Se toma la foto al abrir: una recarga de la planilla no debe borrar lo que se está escribiendo
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, group])

    if (!group) return null

    const parentEje = group.parentId ? columns.find((c) => c.id === group.parentId) : undefined
    const isInstrument = Boolean(parentEje)
    const noun = isInstrument ? "instrumento" : "eje"
    const NounIcon = isInstrument ? InstrumentoIcon : EjeIcon
    const total = Number(drafts.reduce((sum, d) => sum + d.weight, 0).toFixed(2))
    const isSum100 = Math.abs(total - 100) < 0.1
    const weightsChanged = drafts.some((d) => d.weight !== currentWeight(d.node))
    const gradeCount = drafts.reduce((sum, d) => sum + countNodeGrades(d.node, columns, grades), 0)
    const canSave = drafts.length > 0 && isSum100 && drafts.every((d) => d.name.trim() && d.weight > 0)

    const patch = (id: string, change: Partial<NodeDraft>) => setDrafts((prev) => prev.map((d) => (d.node.id === id ? { ...d, ...change } : d)))

    const shareEqually = () => {
        const base = Math.floor(100 / drafts.length)
        setDrafts((prev) => prev.map((d, i) => ({ ...d, weight: i === prev.length - 1 ? 100 - base * (prev.length - 1) : base })))
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!schemeId || !canSave) return
        setIsSaving(true)
        try {
            if (weightsChanged) {
                // El servidor exige que sumen exactamente 10000: lo que sobre del redondeo va al mayor
                const bps = drafts.map((d) => Math.round(d.weight * 100))
                const largest = bps.indexOf(Math.max(...bps))
                bps[largest]! += 10000 - bps.reduce((sum, v) => sum + v, 0)
                await updateWeight.mutateAsync({
                    schemeId,
                    nodeId: drafts[0]!.node.id,
                    payload: {
                        newWeightBps: bps[0]!,
                        siblingWeightAdjustments: drafts.slice(1).map((d, i) => ({ nodeId: d.node.id, weightBps: bps[i + 1]!, newWeightBps: bps[i + 1]! })),
                    },
                })
            }
            for (const d of drafts) {
                const name = d.name.trim()
                if (name === d.node.name && d.color === currentColor(d.node)) continue
                // La descripción se envía tal cual: si falta, el servidor la borra
                await updateNode.mutateAsync({ schemeId, nodeId: d.node.id, payload: { name, description: d.node.description ?? null, color: d.color, colorHex: d.color } })
                onSave?.({ id: d.node.id, name, colorHex: d.color, paletteId: lenioPalette.find((c) => c.hex === d.color)?.id })
            }
            notify.success(`Actualizamos ${drafts.length > 1 ? `los ${noun}s` : `el ${noun}`} de evaluación`, drafts.map((d) => d.name.trim()).join(", "), { icon: <NounIcon className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err) {
            notify.error("No pudimos guardar", getApiErrorMessage(err, "Intenta de nuevo."))
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${nodeDialogClass} max-h-[calc(100svh-2rem)] sm:max-w-2xl`}>
                <NodeDialogHeader tag="Estructura de evaluación" title={`Editar ${noun}s de evaluación`} help={nodeHelp[noun]} />
                <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-4">
                    <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-2 py-1">
                        {parentEje && (
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-muted-foreground">Eje de evaluación</span>
                                <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: currentColor(parentEje) }} />
                                <span className="min-w-0 font-medium break-words text-foreground">{parentEje.name}</span>
                            </div>
                        )}
                        <ul className="space-y-2">
                            {drafts.map((d) => (
                                <li key={d.node.id} className="flex items-center gap-2">
                                    <ColorDot value={d.color} onChange={(color) => patch(d.node.id, { color })} />
                                    <Input value={d.name} onChange={(e) => patch(d.node.id, { name: e.target.value })} aria-label={`Nombre del ${noun}`} autoFocus={d.node.id === group.id} />
                                    <PercentInput value={d.weight} onChange={(weight) => patch(d.node.id, { weight })} label={`Porcentaje de ${d.name}`} />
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
                        {gradeCount > 0 && (
                            <Alert className="border-border bg-warning-subtle text-warning">
                                <TriangleAlert className="size-4" />
                                <AlertDescription className="text-warning">
                                    Ya hay {gradeCount} {gradeCount === 1 ? "nota puesta" : "notas puestas"}. Si cambias los porcentajes, se recalculan los aportes y la definitiva de tus estudiantes.
                                </AlertDescription>
                            </Alert>
                        )}
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
                            Cancelar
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
