"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Loader2 } from "lucide-react"
import { EjeIcon, InstrumentoIcon } from "../evaluation-icons"
import { lenioPalette } from "@/lib/palette"
import { GradebookColumn } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { useUpdateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { ColorSwatches, NodeDialogHeader, nodeDialogClass } from "./node-dialog-parts"

interface EditEvaluationGroupDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    group: GradebookColumn | null
    schemeId?: string
    classId?: string
    onSave?: (updatedGroup: { id: string; name: string; colorHex?: string; paletteId?: string }) => void
}

export function EditEvaluationGroupDialog({
    open,
    onOpenChange,
    group,
    schemeId,
    classId,
    onSave,
}: EditEvaluationGroupDialogProps) {
    const updateNode = useUpdateEvaluationNode(classId)

    const [name, setName] = useState("")
    const [selectedPaletteId, setSelectedPaletteId] = useState<string>("sage")
    const [isSaving, setIsSaving] = useState(false)

    const isSyntheticId = (id?: string | null) => {
        if (!id) return true
        return id === "orphan-group" || id.startsWith("summary_") || id.startsWith("empty_") || id.startsWith("col_")
    }

    const resolveNodeId = (c: GradebookColumn) => {
        if (c.publicId && !isSyntheticId(c.publicId)) return c.publicId
        if (c.nodeId && !isSyntheticId(c.nodeId)) return c.nodeId
        if (c.evaluationNodeId && !isSyntheticId(c.evaluationNodeId)) return c.evaluationNodeId
        return c.id
    }

    useEffect(() => {
        if (group && open) {
            setName(group.name || "")
            const groupColor = (group as any).color || group.colorHex
            const foundPalette = lenioPalette.find(
                (p) => p.hex.toLowerCase() === groupColor?.toLowerCase() || p.id === groupColor
            )
            setSelectedPaletteId(foundPalette?.id || "sage")
        }
    }, [group, open])

    const activeColor = useMemo(() => {
        return lenioPalette.find((p) => p.id === selectedPaletteId) || lenioPalette[0]
    }, [selectedPaletteId])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) {
            notify.error("Falta el nombre", "Por favor ingresa un nombre para el elemento.")
            return
        }

        if (!group) return

        setIsSaving(true)
        try {
            const effectiveSchemeId = schemeId || (group as any)?.schemeId || (group as any)?.evaluationSchemeId
            const realNodeId = resolveNodeId(group)

            if (!effectiveSchemeId) {
                console.error("[EditEvaluationGroupDialog] schemeId no encontrado.", { group, schemeId })
                throw new Error("No identificamos la estructura de evaluación activa para guardar los cambios.")
            }

            if (isSyntheticId(realNodeId)) {
                throw new Error("El elemento seleccionado no tiene un identificador válido en el servidor.")
            }

            await updateNode.mutateAsync({
                schemeId: effectiveSchemeId,
                nodeId: realNodeId,
                payload: {
                    name: name.trim(),
                    color: activeColor?.hex || null,
                    colorHex: activeColor?.hex || null,
                },
            })

            if (onSave) {
                onSave({
                    id: group.id,
                    name: name.trim(),
                    colorHex: activeColor?.hex,
                    paletteId: activeColor?.id,
                })
            }

            notify.success(group.parentId ? "Actualizamos el instrumento" : "Actualizamos el eje", `Guardamos los cambios de ${name.trim()}.`, { icon: group.parentId ? <InstrumentoIcon className="size-5 text-primary" /> : <EjeIcon className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[EditEvaluationGroupDialog Error]", err)
            const exactMsg = getApiErrorMessage(err, "No se pudo actualizar el elemento.")
            notify.error("No pudimos guardar", exactMsg)
        } finally {
            setIsSaving(false)
        }
    }

    if (!group) return null

    const noun = group.parentId ? "instrumento" : "eje"

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${nodeDialogClass} sm:max-w-sm`}>
                <NodeDialogHeader tag="Estructura de evaluación" title={`Editar ${noun}`} />
                <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                    <div className="space-y-4 px-2">
                        <div className="space-y-1.5">
                            <Label htmlFor="group-name">Nombre</Label>
                            <Input id="group-name" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
                        </div>
                        <div className="space-y-2">
                            <Label>Color</Label>
                            <ColorSwatches
                                value={activeColor?.hex ?? ""}
                                onChange={(hex) => setSelectedPaletteId(lenioPalette.find((color) => color.hex === hex)?.id ?? "sage")}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={isSaving || !name.trim()}>
                            {isSaving && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
