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
import { Textarea } from "@workspace/ui/components/textarea"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { GradebookColumn, SiblingWeightAdjustmentDto } from "@/types/gradebook"
import { useCreateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { sileo } from "sileo"
import { CheckSquare, Calendar, AlertCircle, Sparkles, FolderTree, Layers, Equal } from "lucide-react"
import { formatPercent } from "../gradebook-calculations"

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
    const [dueDate, setDueDate] = useState<string>("")
    const [description, setDescription] = useState("")
    const [serverError, setServerError] = useState<string | null>(null)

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
            setDueDate("")
            setDescription("")
            setServerError(null)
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
        setServerError(null)

        const trimmed = name.trim()
        if (!trimmed) {
            const msg = "Ingresa el nombre de la actividad evaluativa."
            setServerError(msg)
            sileo.error({ title: "Campo requerido", description: msg })
            return
        }

        if (!effectiveParentId) {
            const msg = "Debes seleccionar el instrumento de evaluación donde se ubicará la actividad."
            setServerError(msg)
            sileo.error({ title: "Instrumento de evaluación requerido", description: msg })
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
                dueDate: dueDate ? new Date(dueDate).toISOString() : null,
                siblingWeightAdjustments: weightCalculation.siblingAdjustments,
                description: description.trim() || null,
                color: inheritedColor,
                colorHex: inheritedColor,
            })

            sileo.success({
                title: "Actividad creada",
                description: `"${trimmed}" se ha añadido correctamente a ${selectedGroupObj?.name || "el instrumento de evaluación"}.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[AddEvaluationActivityDialog Error]", err)

            let exactErrorMsg = ""
            if (err?.validationErrors && typeof err.validationErrors === "object") {
                const parts: string[] = []
                for (const [key, val] of Object.entries(err.validationErrors)) {
                    if (Array.isArray(val)) {
                        parts.push(`${key}: ${val.join(", ")}`)
                    } else if (val) {
                        parts.push(`${key}: ${String(val)}`)
                    }
                }
                if (parts.length > 0) exactErrorMsg = parts.join(" • ")
            } else if (err?.data?.errors && typeof err.data.errors === "object") {
                const parts: string[] = []
                for (const [key, val] of Object.entries(err.data.errors)) {
                    if (Array.isArray(val)) {
                        parts.push(`${key}: ${val.join(", ")}`)
                    } else if (val) {
                        parts.push(`${key}: ${String(val)}`)
                    }
                }
                if (parts.length > 0) exactErrorMsg = parts.join(" • ")
            } else if (err?.detail) {
                exactErrorMsg = err.detail
            } else if (err?.data?.detail) {
                exactErrorMsg = err.data.detail
            } else if (err?.data?.message) {
                exactErrorMsg = err.data.message
            } else if (err?.data?.title && err.data.title !== "One or more validation errors occurred.") {
                exactErrorMsg = err.data.title
            } else if (err?.message) {
                exactErrorMsg = err.message
            } else {
                exactErrorMsg = "No se pudo guardar la actividad en el servidor."
            }

            setServerError(exactErrorMsg)
            sileo.error({
                title: `Error al crear actividad ${err?.status ? `(${err.status})` : ""}`,
                description: exactErrorMsg,
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg  shadow-2xl">
                <DialogHeader className="">
                    <DialogTitle className="">
                        Nueva Actividad Calificable
                    </DialogTitle>
                    <DialogDescription className="">
                        Crea una columna en el calificador. Todas las actividades de este eje o instrumento se promedian de forma equitativa automáticamente.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 ">
                    {/* Alerta de Error del Servidor */}
                    {serverError && (
                        <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300 animate-in fade-in">
                            <AlertCircle className="size-4 text-red-500 shrink-0 mt-0.5" />
                            <div className="flex-1 whitespace-pre-wrap leading-relaxed">
                                <span className="font-bold block text-red-800 dark:text-red-200 mb-0.5">
                                    Error del Servidor:
                                </span>
                                {serverError}
                            </div>
                        </div>
                    )}

                    {/* Selector de Eje / Instrumento Padre */}
                    <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                            <Label className="text-xs flex items-center gap-1.5">
                                <FolderTree className="size-3.5 " />
                                <span>Instrumento Contenedor <span className="text-red-500">*</span></span>
                            </Label>
                        </div>

                        {availableGroups.length === 0 ? (
                            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
                                <span>No hay instrumentos de evaluación creados aún en este periodo.</span>
                                {onCreateComponentRequest && (
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="outline"
                                        onClick={onCreateComponentRequest}
                                        className="h-7 text-xs border-amber-300 font-bold"
                                    >
                                        Crear Instrumento
                                    </Button>
                                )}
                            </div>
                        ) : (
                            <Select value={selectedParentId} onValueChange={setSelectedParentId}>
                                <SelectTrigger className="rounded-lg">
                                    <SelectValue placeholder="Seleccionar instrumento de evaluación..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-lg max-h-56">
                                    {availableGroups.map((grp) => (
                                        <SelectItem key={grp.id} value={grp.id} className="text-xs">
                                            <div className="flex items-center gap-2 min-w-0">
                                                <span
                                                    className="size-2.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
                                                    style={{ backgroundColor: grp.colorHex || "#3E8B76" }}
                                                />
                                                <span className="truncate">{grp.pathLabel}</span>
                                                <span className="text-muted-foreground text-[11px] shrink-0 font-normal">
                                                    ({formatPercent(grp.localWeightPercentage)})
                                                </span>
                                            </div>
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                    </div>

                    {/* Nombre de la Actividad */}
                    <div className="space-y-1.5">
                        <Label htmlFor="act-name" className="text-xs">
                            Nombre de la Actividad <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="act-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Nombre de la actividad"
                            className="rounded-lg"
                            autoFocus
                            required
                        />
                    </div>

                    {/* Banner Informativo de Promedio Equitativo Automático */}


                    {/* Fecha de Entrega Opcional */}


                    {/* Descripción del Desempeño / Criterio */}
                    <div className="space-y-1.5">
                        <Label htmlFor="act-desc" className="text-xs  flex items-center justify-between">
                            <span>Descripción / Criterio del Desempeño</span>
                            <span className="text-[10px] text-muted-foreground font-normal">Opcional</span>
                        </Label>
                        <Textarea
                            id="act-desc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder=""
                            rows={3}
                            className="text-xs rounded-lg resize-none font-normal"
                        />
                    </div>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={createNode.isPending}
                            className="px-4 text-xs rounded-lg"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={createNode.isPending || !name.trim() || availableGroups.length === 0}
                            className="px-5 text-xs  rounded-lg !bg-[#19303E] dark:!bg-emerald-600 !text-white gap-1.5 shadow-xs cursor-pointer"
                        >
                            <span>{createNode.isPending ? "Añadiendo..." : "Añadir Actividad"}</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
