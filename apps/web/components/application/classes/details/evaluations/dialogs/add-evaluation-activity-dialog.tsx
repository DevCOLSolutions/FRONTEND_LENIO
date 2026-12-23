"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { GradebookColumn, SiblingWeightAdjustmentDto } from "@/types/gradebook"
import { useCreateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { Loader2 } from "lucide-react"
import { ActividadIcon } from "../evaluation-icons"
import { NodeDialogHeader, nodeDialogClass } from "./node-dialog-parts"

interface AddEvaluationActivityDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    columns: GradebookColumn[]
    defaultParentId?: string | null
    defaultParentColor?: string | null
    onCreateComponentRequest?: () => void
}

export function AddEvaluationActivityDialog({
    open,
    onOpenChange,
    classId,
    schemeId,
    columns,
    defaultParentId = null,
    defaultParentColor = null,
    onCreateComponentRequest,
}: AddEvaluationActivityDialogProps) {
    const createNode = useCreateEvaluationNode(classId)

    const [name, setName] = useState("")
    const [selectedParentId, setSelectedParentId] = useState<string>("")
    const [description, setDescription] = useState("")

    // Instrumentos disponibles con sus rutas jerárquicas (Eje ➜ Instrumento) y color del nodo padre
    const availableGroups = useMemo(() => {
        const allGroups = columns.filter((c) => c.type === "Group")
        // Jerarquía estricta: Eje -> Instrumento -> Actividad.
        // Las actividades SOLO pueden pertenecer a un Instrumento (grupo con parentId), nunca directamente a un Eje.
        const instrumentos = allGroups.filter((g) => Boolean(g.parentId && g.parentId !== "root-general"))
        const targetGroups = instrumentos.length > 0 ? instrumentos : allGroups
        return targetGroups.map((g) => {
            const parentEje = allGroups.find((x) => x.id === g.parentId)
            const pathLabel = parentEje ? `${parentEje.name} ➜ ${g.name}` : g.name
            const resolvedColor =
                (g.id === defaultParentId ? defaultParentColor : null) ||
                (g as any).colorHex ||
                (g as any).color ||
                parentEje?.colorHex ||
                (parentEje as any)?.color ||
                null

            return {
                ...g,
                pathLabel,
                colorHex: resolvedColor,
            }
        })
    }, [columns, defaultParentId, defaultParentColor])

    // Determinar el parentId efectivo
    const effectiveParentId = useMemo(() => {
        if (selectedParentId) return selectedParentId
        if (defaultParentId && availableGroups.some((g) => g.id === defaultParentId)) return defaultParentId
        return availableGroups[0]?.id ?? null
    }, [selectedParentId, defaultParentId, availableGroups])

    // Hermanos existentes en este componente o subcomponente
    const existingSiblings = useMemo(() => {
        return columns.filter((c) => (c.parentId || null) === (effectiveParentId || null))
    }, [columns, effectiveParentId])

    const selectedGroupObj = useMemo(() => {
        return availableGroups.find((g) => g.id === effectiveParentId) || null
    }, [availableGroups, effectiveParentId])

    useEffect(() => {
        if (open) {
            setName("")
            setSelectedParentId(defaultParentId || (availableGroups[0]?.id ?? ""))
            setDescription("")
        }
    }, [open, defaultParentId, availableGroups])

    // Cálculo de división equitativa automática (100% / N actividades)
    // El docente NO tiene que ingresar porcentajes: todas las actividades del componente se promedian equitativamente.
    const weightCalculation = useMemo(() => {
        const totalCount = existingSiblings.length + 1
        const baseBps = Math.floor(10000 / totalCount)
        const remainderBps = 10000 - baseBps * totalCount
        const newWeightBps = baseBps + remainderBps

        const siblingAdjustments: SiblingWeightAdjustmentDto[] = existingSiblings.map((s) => ({
            nodeId: s.id,
            weightBps: baseBps,
            newWeightBps: baseBps,
        }))

        const percentagePerItem = Number((100 / totalCount).toFixed(2))

        return {
            totalCount,
            newWeightBps,
            percentagePerItem,
            siblingAdjustments: siblingAdjustments.length > 0 ? siblingAdjustments : undefined,
        }
    }, [existingSiblings])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        const trimmed = name.trim()
        if (!trimmed) {
            const msg = "Ingresa el nombre de la actividad evaluativa."
            notify.error("Falta un dato", msg)
            return
        }

        if (!effectiveParentId) {
            const msg = "Debes seleccionar el instrumento de evaluación donde se ubicará la actividad."
            notify.error("Falta el instrumento", msg)
            return
        }

        try {
            const inheritedColor =
                selectedGroupObj?.colorHex ||
                (selectedGroupObj as any)?.color ||
                (effectiveParentId === defaultParentId ? defaultParentColor : null) ||
                null
            await createNode.mutateAsync({
                schemeId,
                parentId: effectiveParentId,
                name: trimmed,
                type: "Leaf",
                nodeType: 2,
                weightBps: weightCalculation.newWeightBps,
                weightPercentage: weightCalculation.percentagePerItem,
                localWeightPercentage: weightCalculation.percentagePerItem,
                orderIndex: existingSiblings.length,
                siblingWeightAdjustments: weightCalculation.siblingAdjustments,
                description: description.trim() || null,
                color: inheritedColor,
                colorHex: inheritedColor,
            })

            notify.success("Creamos tu actividad", `${trimmed} quedó en ${selectedGroupObj?.name || "el instrumento"}.`, { icon: <ActividadIcon className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[AddEvaluationActivityDialog Error]", err)

            const exactErrorMsg = getApiErrorMessage(err, "Intenta de nuevo.")
            notify.error("No pudimos crear la actividad", exactErrorMsg)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${nodeDialogClass} sm:max-w-md`}>
                <NodeDialogHeader tag="Estructura de evaluación" title="Nueva actividad" />

                {availableGroups.length === 0 ? (
                    <>
                        <p className="px-2 text-sm text-muted-foreground">Las actividades van dentro de un instrumento. Crea uno primero.</p>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                                Cancelar
                            </Button>
                            {onCreateComponentRequest && (
                                <Button type="button" onClick={onCreateComponentRequest}>
                                    Crear instrumento
                                </Button>
                            )}
                        </DialogFooter>
                    </>
                ) : (
                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        <div className="space-y-4 px-2">
                            <div className="space-y-1.5">
                                <Label htmlFor="act-name">Nombre</Label>
                                <Input id="act-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
                            </div>
                            <div className="space-y-1.5">
                                <Label>Instrumento</Label>
                                <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56">
                                        {availableGroups.map((group) => (
                                            <SelectItem key={group.id} value={group.id}>
                                                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: group.colorHex || "#3E8B76" }} />
                                                <span className="truncate">{group.pathLabel}</span>
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <div className="space-y-1.5">
                                <Label htmlFor="act-desc">
                                    Criterio <span className="font-normal text-muted-foreground">(opcional)</span>
                                </Label>
                                <Textarea id="act-desc" value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-20 resize-none text-sm" />
                            </div>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={createNode.isPending}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={createNode.isPending || !name.trim()}>
                                {createNode.isPending && <Loader2 className="size-4 animate-spin" />}
                                Crear actividad
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
