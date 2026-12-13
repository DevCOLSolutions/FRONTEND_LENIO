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
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import {
    FolderTree,
    Layers,
    FileText,
    Check,
    Palette,
    Save,
    Sigma,
    Calendar,
    Sparkles,
} from "lucide-react"
import { lenioPalette } from "@/lib/palette"
import { GradebookColumn } from "@/types/gradebook"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"
import { useUpdateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { formatPercent } from "../gradebook-calculations"

interface EditEvaluationGroupDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    group: GradebookColumn | null
    activities?: GradebookColumn[]
    schemeId?: string
    classId?: string
    onSave?: (updatedGroup: { id: string; name: string; colorHex?: string; paletteId?: string }) => void
}

export function EditEvaluationGroupDialog({
    open,
    onOpenChange,
    group,
    activities = [],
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

    const groupActivities = useMemo(() => {
        if (!group) return []
        return activities.filter(
            (a) => a.parentId === group.id || (a as any).parentNodeId === group.id
        )
    }, [group, activities])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!name.trim()) {
            sileo.error({
                title: "Nombre requerido", description: "Por favor ingresa un nombre para el elemento.", fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (!group) return

        setIsSaving(true)
        try {
            const effectiveSchemeId = schemeId || (group as any)?.schemeId || (group as any)?.evaluationSchemeId
            const realNodeId = resolveNodeId(group)

            if (!effectiveSchemeId) {
                console.error("[EditEvaluationGroupDialog] schemeId no encontrado.", { group, schemeId })
                throw new Error("No se identificó el esquema de evaluación activo para guardar los cambios en el servidor.")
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

            sileo.success({
                title: group.parentId ? "Instrumento actualizado" : "Eje de evaluación actualizado",
                description: `Se guardaron los cambios de "${name.trim()}".`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[EditEvaluationGroupDialog Error]", err)
            const exactMsg = err?.detail || err?.data?.detail || err?.message || "No se pudo actualizar el elemento."
            sileo.error({
                title: "Error al guardar", description: exactMsg, fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } finally {
            setIsSaving(false)
        }
    }

    if (!group) return null

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl  shadow-2xl">
                <form onSubmit={handleSubmit} className="">
                    <DialogHeader className="">
                        <DialogTitle className="">
                            Editar {group.parentId ? "Instrumento de Evaluación" : "Eje de Evaluación"}
                        </DialogTitle>
                        <DialogDescription className="">
                            Personaliza el nombre, tema de color y visualiza las actividades asociadas.
                        </DialogDescription>
                    </DialogHeader>


                    {/* NOMBRE DEL GRUPO */}
                    <div className="space-y-2 my-4">
                        <Label htmlFor="group-name" className="text-xs">
                            Nombre del {group.parentId ? "Instrumento de Evaluación" : "Eje de Evaluación"} <span className="text-red-500 ">*</span>
                        </Label>
                        <Input
                            id="group-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder=""
                            className="rounded-lg focus-visible:ring-1"
                            autoFocus
                        />
                    </div>

                    {/* PALETA DE COLORES LENIO */}
                    <Label htmlFor="group-" className="text-xs">
                        Color
                    </Label>
                    <div className="mt-2 rounded-lg border">

                        <div className="flex  pt-2 px-3">
                            <div className="grid grid-cols-6 ">

                                {lenioPalette.map((p) => {
                                    const isSelected = selectedPaletteId === p.id
                                    return (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => setSelectedPaletteId(p.id)}
                                            className={cn(
                                                "group flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-all cursor-pointer text-left relative",
                                                isSelected
                                                    ? "border-transparent   "
                                                    : "border-transparent "
                                            )}
                                            title={p.name}
                                        >
                                            <div
                                                className="size-5 rounded-lg flex items-center justify-center shadow-2xs transition-transform group-hover:scale-110"
                                                style={{ backgroundColor: p.hex }}
                                            >
                                                {isSelected && (
                                                    <Check
                                                        className="size-4 drop-shadow-xs"
                                                        style={{ color: p.text }}
                                                    />
                                                )}
                                            </div>

                                        </button>
                                    )
                                })}
                            </div>
                            <div className="space-y-2 p-2 rounded-2xl ">


                                <div className="flex items-center gap-3 p-2 rounded-xl border" style={{
                                    backgroundColor: `${activeColor?.hex}10`,
                                    borderColor: `${activeColor?.hex}30`,
                                }}>
                                    <div
                                        className="w-14 h-12 rounded-lg flex flex-col items-center justify-center font-mono border shadow-2xs"
                                        style={{
                                            backgroundColor: `${activeColor?.hex}20`,
                                            borderColor: `${activeColor?.hex}40`,
                                            color: activeColor?.hex,
                                        }}
                                    >
                                        <div className="flex items-center gap-0.5 text-[10px] ">
                                            <span>Total</span>
                                        </div>
                                        <span className="text-[9px]  opacity-80">
                                            {formatPercent(group.localWeightPercentage)}
                                        </span>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        <div className="text-xs  truncate">
                                            {name.trim() || group.name}
                                        </div>
                                        <div className="text-[11px] text-muted-foreground">
                                            Aporte neto calculado en tiempo real con este tema visual.
                                        </div>
                                    </div>
                                </div>
                            </div>

                        </div>

                    </div>

                    {/* VISTA PREVIA DE LA COLUMNA Σ TOTAL */}

                    <Label htmlFor="group-name" className="text-xs pt-3">
                        Actividades en este {group.parentId ? "instrumento" : "eje"} ({groupActivities.length})
                    </Label>
                    {/* ACTIVIDADES ASOCIADAS */}
                    <div className="border p-2 rounded-lg mt-2 mb-4">


                        {groupActivities.length === 0 ? (
                            <div className="border p-4 rounded-lg border border-dashed border-slate-200 dark:border-slate-800 text-center text-xs text-muted-foreground">
                                No hay actividades creadas directamente bajo este {group.parentId ? "instrumento" : "eje"} aún.
                            </div>
                        ) : (
                            <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                                {groupActivities.map((act, idx) => (
                                    <div
                                        key={act.id || idx}
                                        className="flex items-center justify-between p-2 rounded-lg  border bg-muted/50 text-xs"
                                    >
                                        <div className="flex items-center gap-2 min-w-0">
                                            <span className=" truncate">
                                                {act.name}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 shrink-0">
                                            {act.dueDate && (
                                                <span className="text-[10px] flex items-center gap-1">
                                                    <Calendar className="size-2.5" />
                                                    {new Date(act.dueDate).toLocaleDateString("es-CO", {
                                                        day: "numeric",
                                                        month: "short",
                                                    })}
                                                </span>
                                            )}

                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <DialogFooter className="flex items-center justify-end gap-2 ">
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={() => onOpenChange(false)}
                            className="rounded-lg cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={isSaving || !name.trim()}
                            className="bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white cursor-pointer text-white shadow-xs"

                        >
                            <Save className="size-4" />
                            <span>Guardar cambios</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
