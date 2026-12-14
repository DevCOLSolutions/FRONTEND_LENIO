"use client"

import React, { useState } from "react"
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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { GradebookColumn, AcademicPeriodDto, SiblingWeightAdjustmentDto } from "@/types/gradebook"
import { useCreateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { sileo } from "sileo"
import { Plus, Sparkles, Calendar, Layers, CheckSquare, AlertCircle, Palette, Check } from "lucide-react"
import { lenioPalette } from "@/lib/palette"
import { cn } from "@workspace/ui/lib/utils"
import { formatPercent } from "../gradebook-calculations"

interface AddEvaluationNodeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    columns: GradebookColumn[]
    academicPeriods?: AcademicPeriodDto[]
    defaultParentId?: string | null
    defaultType?: "Leaf" | "Group"
}

export function AddEvaluationNodeDialog({
    open,
    onOpenChange,
    classId,
    schemeId,
    columns,
    academicPeriods = [],
    defaultParentId = null,
    defaultType = "Leaf",
}: AddEvaluationNodeDialogProps) {
    const createNode = useCreateEvaluationNode(classId)

    const [nodeType, setNodeType] = useState<"Leaf" | "Group">(defaultType)
    const [name, setName] = useState("")
    const [parentId, setParentId] = useState<string>(defaultParentId || "")
    const [weightPercentage, setWeightPercentage] = useState<number>(20)
    const [dueDate, setDueDate] = useState<string>("")
    const [description, setDescription] = useState("")
    const [selectedColor, setSelectedColor] = useState<string>(lenioPalette[0]?.hex || "#3E8B76")
    const [serverError, setServerError] = useState<string | null>(null)

    // Categorías o grupos disponibles como padres
    const parentOptions = React.useMemo(() => {
        return columns.filter((c) => c.type === "Group")
    }, [columns])

    React.useEffect(() => {
        if (open) {
            setNodeType(defaultType)
            setName("")
            setParentId(defaultParentId || parentOptions[0]?.id || "")
            setWeightPercentage(20)
            setDueDate("")
            setDescription("")
            setSelectedColor(lenioPalette[0]?.hex || "#3E8B76")
            setServerError(null)
        }
    }, [open, defaultType, defaultParentId, parentOptions])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setServerError(null)

        const trimmed = name.trim()
        if (!trimmed) {
            const msg = "Ingresa el nombre del elemento."
            setServerError(msg)
            sileo.error({ title: "Campo requerido", description: msg })
            return
        }

        const effectiveParentId = nodeType === "Leaf" ? (parentId || parentOptions[0]?.id || null) : (parentId || null)

        // Buscar hermanos existentes bajo este mismo padre
        const existingSiblings = columns.filter((c) => (c.parentId || null) === effectiveParentId)

        let calculatedWeightBps = 10000
        let siblingWeightAdjustments: SiblingWeightAdjustmentDto[] | undefined = undefined

        if (existingSiblings.length > 0) {
            const validWeight = Math.max(1, Math.min(99, Number(weightPercentage) || 20))
            calculatedWeightBps = validWeight * 100
            const remainingBps = 10000 - calculatedWeightBps
            const currentSum = existingSiblings.reduce(
                (sum, s) => sum + (s.weightBps || Math.round((s.localWeightPercentage || 1) * 100)),
                0
            ) || 10000

            let allocated = 0
            siblingWeightAdjustments = existingSiblings.map((s, idx) => {
                const currentBps = s.weightBps || Math.round((s.localWeightPercentage || 1) * 100)
                const isLast = idx === existingSiblings.length - 1
                const adjustedBps = isLast
                    ? Math.max(1, remainingBps - allocated)
                    : Math.max(1, Math.round((currentBps / currentSum) * remainingBps))
                allocated += adjustedBps
                return {
                    nodeId: s.id,
                    weightBps: adjustedBps,
                    newWeightBps: adjustedBps,
                }
            })
        }

        try {
            const selectedParent = parentOptions.find((p) => p.id === effectiveParentId)
            const resolvedColor = nodeType === "Leaf"
                ? ((selectedParent as any)?.color || selectedParent?.colorHex || null)
                : (selectedColor || null)

            await createNode.mutateAsync({
                schemeId,
                parentId: effectiveParentId,
                name: trimmed,
                type: nodeType,
                nodeType: nodeType === "Leaf" ? 2 : 1,
                weightBps: calculatedWeightBps,
                weightPercentage: calculatedWeightBps / 100,
                localWeightPercentage: calculatedWeightBps / 100,
                orderIndex: existingSiblings.length,
                siblingWeightAdjustments,
                dueDate: dueDate || null,
                description: description.trim() || null,
                color: resolvedColor,
                colorHex: resolvedColor,
            })

            sileo.success({
                title: nodeType === "Leaf" ? "Actividad creada" : "Eje de evaluación creado",
                description: `"${trimmed}" se añadió al calificador.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[AddEvaluationNodeDialog Error]", {
                error: err,
                status: err?.status,
                data: err?.data,
                validationErrors: err?.validationErrors,
                message: err?.message,
            })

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
                exactErrorMsg = "No se pudo guardar el elemento evaluable en el servidor."
            }

            setServerError(exactErrorMsg)
            sileo.error({
                title: `Error al crear ${nodeType === "Leaf" ? "actividad" : "eje de evaluación"} ${err?.status ? `(${err.status})` : ""}`,
                description: exactErrorMsg,
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <DialogHeader className="space-y-1">
                    <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                        {nodeType === "Leaf" ? (
                            <>
                                <CheckSquare className="size-5 text-[#19303E] dark:text-emerald-400" />
                                Nueva Actividad Calificable
                            </>
                        ) : (
                            <>
                                <Layers className="size-5 text-[#19303E] dark:text-emerald-400" />
                                Nuevo Eje de Evaluación
                            </>
                        )}
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500">
                        {nodeType === "Leaf"
                            ? "Crea una tarea, examen, taller o quiz dentro de un eje de evaluación."
                            : "Crea una agrupación ponderada (ej. Talleres 40%, Parciales 40%)."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    {/* Banner de error si falla */}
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
                    {/* Selector de Tipo (Actividad vs Eje) */}
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl">
                        <button
                            type="button"
                            onClick={() => setNodeType("Leaf")}
                            className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                nodeType === "Leaf"
                                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                            }`}
                        >
                            Actividad (Leaf)
                        </button>
                        <button
                            type="button"
                            onClick={() => setNodeType("Group")}
                            className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                                nodeType === "Group"
                                    ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                                    : "text-slate-500 hover:text-slate-900 dark:hover:text-white"
                            }`}
                        >
                            Eje de Evaluación (Group)
                        </button>
                    </div>

                    {/* Nombre */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Nombre de la {nodeType === "Leaf" ? "actividad" : "eje de evaluación"} <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={nodeType === "Leaf" ? "Ej. Taller 1: Ecuaciones cuadráticas" : "Ej. Evaluaciones Parciales"}
                            className="rounded-xl"
                            autoFocus
                        />
                    </div>

                    {/* Selector de Color Lenio si es Grupo */}
                    {nodeType === "Group" && (
                        <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <Palette className="size-3.5 text-primary" />
                                <span>Color temático (Paleta Lenio)</span>
                            </Label>
                            <div className="grid grid-cols-6 gap-1.5 pt-1">
                                {lenioPalette.map((p) => {
                                    const isSelected = selectedColor.toLowerCase() === p.hex.toLowerCase()
                                    return (
                                        <button
                                            key={p.id}
                                            type="button"
                                            onClick={() => setSelectedColor(p.hex)}
                                            title={p.name}
                                            className={cn(
                                                "size-7 rounded-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-2xs",
                                                isSelected && "ring-2 ring-offset-1 ring-slate-900 dark:ring-white"
                                            )}
                                            style={{ backgroundColor: p.hex }}
                                        >
                                            {isSelected && (
                                                <Check className="size-3.5" style={{ color: p.text }} />
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Contenedor Padre (Categoría o Periodo) */}
                    {parentOptions.length > 0 && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Ubicar dentro de
                            </Label>
                            <Select value={parentId} onValueChange={setParentId}>
                                <SelectTrigger className="rounded-xl">
                                    <SelectValue placeholder="Seleccionar grupo padre..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {parentOptions.map((opt) => (
                                        <SelectItem key={opt.id} value={opt.id} className="text-xs">
                                            {opt.name} ({formatPercent(opt.localWeightPercentage)})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Ponderación y Fecha Límite */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                Ponderación (%)
                            </Label>
                            <Input
                                type="number"
                                min={0}
                                max={100}
                                value={weightPercentage}
                                onChange={(e) => setWeightPercentage(Number(e.target.value))}
                                className="rounded-xl text-center"
                            />
                        </div>

                        {nodeType === "Leaf" && (
                            <div className="space-y-1.5">
                                <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                                    Fecha de entrega
                                </Label>
                                <Input
                                    type="date"
                                    value={dueDate}
                                    onChange={(e) => setDueDate(e.target.value)}
                                    className="rounded-xl"
                                />
                            </div>
                        )}
                    </div>

                    {/* Descripción opcional */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Descripción / Criterio del Desempeño (opcional)
                        </Label>
                        <Textarea
                            rows={3}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="ej. Reconoce y aplica adecuadamente las propiedades de las funciones algebraicas en la resolución de problemas."
                            className="text-xs rounded-xl"
                        />
                    </div>

                    <DialogFooter className="pt-2 gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="h-9 text-xs rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={createNode.isPending}
                            className="h-9 text-xs rounded-xl !bg-[#19303E] hover:!bg-[#19303E]/90 !text-white"
                        >
                            {createNode.isPending ? "Guardando..." : "Crear Elemento"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
