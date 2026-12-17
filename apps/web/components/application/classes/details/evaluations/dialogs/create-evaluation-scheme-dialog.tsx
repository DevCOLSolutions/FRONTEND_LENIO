"use client"

import React, { useState, useEffect } from "react"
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
import { Switch } from "@workspace/ui/components/switch"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { EvaluationCategoryDto, InitialNodeDraft, AcademicPeriodDto, EvaluationSchemeDto } from "@/types/gradebook"
import { useCreateEvaluationScheme, useCloneEvaluationScheme } from "@/hooks/evaluations/use-evaluation-schemes"
import { sileo } from "sileo"
import { Layers, Sparkles, SlidersHorizontal, Calculator, Check, AlertCircle, Calendar, Copy } from "lucide-react"

interface CreateEvaluationSchemeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    className?: string
    defaultScaleMin?: number
    defaultScaleMax?: number
    defaultPassingScore?: number
    defaultDecimalPlaces?: number
    evaluationCategories?: EvaluationCategoryDto[]
    academicPeriods?: AcademicPeriodDto[]
    selectedPeriodId?: string
    existingSchemes?: EvaluationSchemeDto[]
}

export function CreateEvaluationSchemeDialog({
    open,
    onOpenChange,
    classId,
    className,
    defaultScaleMin = 1.0,
    defaultScaleMax = 5.0,
    defaultPassingScore = 3.0,
    defaultDecimalPlaces = 1,
    evaluationCategories = [],
    academicPeriods = [],
    selectedPeriodId,
    existingSchemes = [],
}: CreateEvaluationSchemeDialogProps) {
    const createScheme = useCreateEvaluationScheme(classId)
    const cloneScheme = useCloneEvaluationScheme(classId)

    const [academicPeriodId, setAcademicPeriodId] = useState<string>(selectedPeriodId || "")
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [includeCategories, setIncludeCategories] = useState(true)
    const [serverError, setServerError] = useState<string | null>(null)

    const currentPeriod = academicPeriods.find((p) => p.id === academicPeriodId) || academicPeriods[0]

    // Esquemas disponibles en otros periodos para clonar
    const sourceSchemesToClone = React.useMemo(() => {
        return existingSchemes.filter((s) => s.academicPeriodId && s.academicPeriodId !== academicPeriodId)
    }, [existingSchemes, academicPeriodId])

    useEffect(() => {
        if (open) {
            const effectivePid = selectedPeriodId && selectedPeriodId !== "all" ? selectedPeriodId : academicPeriods[0]?.id || ""
            setAcademicPeriodId(effectivePid)
            const targetPeriod = academicPeriods.find((p) => p.id === effectivePid)
            const periodSuffix = targetPeriod ? ` - ${targetPeriod.name}` : ""
            setName(className ? `Estructura de evaluación - ${className}${periodSuffix}` : `Estructura de evaluación${periodSuffix}`)
            setDescription("Ponderación jerárquica y registro de actividades evaluativas.")
            setIncludeCategories(true)
            setServerError(null)
        }
    }, [open, className, selectedPeriodId, academicPeriods])

    const handlePeriodChange = (newPid: string) => {
        setAcademicPeriodId(newPid)
        const targetPeriod = academicPeriods.find((p) => p.id === newPid)
        const periodSuffix = targetPeriod ? ` - ${targetPeriod.name}` : ""
        setName(className ? `Estructura de evaluación - ${className}${periodSuffix}` : `Estructura de evaluación${periodSuffix}`)
    }

    const handleCloneFromExisting = async (sourceSchemeId: string) => {
        const source = existingSchemes.find((s) => s.id === sourceSchemeId)
        if (!source) return
        setServerError(null)

        try {
            await cloneScheme.mutateAsync({
                schemeId: sourceSchemeId,
                newName: name.trim() || `Estructura - ${currentPeriod?.name || "Periodo"}`,
                targetClassId: classId,
                targetPeriodId: academicPeriodId || null,
            })

            sileo.success({
                title: "Estructura clonada",
                description: `Se copió la estructura de "${source.name}" para ${currentPeriod?.name || "el periodo"}.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            setServerError(err?.message || "No pudimos clonar la estructura.")
            sileo.error({ title: "Error al clonar", description: err?.message || "No pudimos duplicar la estructura." })
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setServerError(null)

        const trimmed = name.trim()
        if (!trimmed) {
            const msg = "Escribe el nombre de la estructura de evaluación."
            setServerError(msg)
            sileo.error({ title: "Campo requerido", description: msg })
            return
        }

        // Construir nodos iniciales si se seleccionó incluir las categorías de la clase
        let initialNodes: InitialNodeDraft[] | undefined = undefined
        if (includeCategories && evaluationCategories.length > 0) {
            let runningBps = 0
            initialNodes = evaluationCategories.map((cat, idx) => {
                const isLast = idx === evaluationCategories.length - 1
                const calculatedBps = Math.round((cat.weightPercentage || 0) * 100)
                const weightBps = isLast ? Math.max(100, 10000 - runningBps) : calculatedBps
                runningBps += weightBps

                return {
                    name: cat.name,
                    weightBps,
                    nodeType: 1 as const, // Group
                    orderIndex: idx + 1,
                }
            })
        }

        try {
            await createScheme.mutateAsync({
                name: trimmed,
                description: description.trim() || null,
                scaleMin: Number(defaultScaleMin),
                scaleMax: Number(defaultScaleMax),
                passingScore: Number(defaultPassingScore),
                decimalPlaces: Number(defaultDecimalPlaces),
                isTemplate: false,
                classId: classId ? String(classId) : null,
                academicPeriodId: academicPeriodId ? String(academicPeriodId) : null,
                initialNodes,
            })

            sileo.success({
                title: "Estructura de evaluación creada",
                description: `Se configuró exitosamente "${trimmed}" para ${currentPeriod?.name || "la clase"}.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[CreateEvaluationSchemeDialog Error]", {
                error: err,
                status: err?.status,
                data: err?.data,
                validationErrors: err?.validationErrors,
                message: err?.message,
            })

            // Extracción minuciosa del error exacto del backend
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
                exactErrorMsg = "Ocurrió un error inesperado al procesar la solicitud en el servidor."
            }

            setServerError(exactErrorMsg)

            sileo.error({
                title: `No pudimos crear la estructura ${err?.status ? `(${err.status})` : ""}`,
                description: exactErrorMsg,
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg rounded-3xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl">
                <DialogHeader className="space-y-1.5">
                    <div className="size-10 rounded-2xl bg-[#19303E]/10 dark:bg-emerald-950/50 text-[#19303E] dark:text-emerald-400 flex items-center justify-center mb-1">
                        <Layers className="size-5" />
                    </div>
                    <DialogTitle className="text-lg font-black text-slate-900 dark:text-white">
                        Crear Esquema de Evaluación
                    </DialogTitle>
                    <DialogDescription className="text-xs text-slate-500 leading-relaxed">
                        Configura el nombre y la estructura de ejes de evaluación para esta clase.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 pt-2">
                    {/* Alerta de Error Exacto del Servidor */}
                    {serverError && (
                        <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300 animate-in fade-in">
                            <AlertCircle className="size-4 text-red-500 shrink-0 mt-0.5" />
                            <div className="flex-1 whitespace-pre-wrap leading-relaxed">
                                <span className="font-bold block text-red-800 dark:text-red-200 mb-0.5">
                                    Detalle del Error del Servidor:
                                </span>
                                {serverError}
                            </div>
                        </div>
                    )}

                    {/* Selector de Periodo Académico */}
                    {academicPeriods.length > 0 && (
                        <div className="space-y-1.5">
                            <Label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                                <Calendar className="size-3.5 text-[#19303E] dark:text-emerald-400" />
                                <span>Periodo Académico Asignado</span>
                            </Label>
                            <Select value={academicPeriodId} onValueChange={handlePeriodChange}>
                                <SelectTrigger className="rounded-xl font-bold">
                                    <SelectValue placeholder="Selecciona el periodo académico..." />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl">
                                    {academicPeriods.map((p) => (
                                        <SelectItem key={p.id} value={p.id || ""} className="text-xs">
                                            {p.name} ({p.weightPercentage}%)
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}

                    {/* Opción de Clonar Esquema de otro periodo si existe */}
                    {sourceSchemesToClone.length > 0 && (
                        <div className="p-3 bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 rounded-2xl space-y-2">
                            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                                <Copy className="size-3.5 text-[#19303E] dark:text-emerald-400" />
                                <span>¿Copiar estructura de otro periodo?</span>
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {sourceSchemesToClone.map((source) => {
                                    const sourcePeriod = academicPeriods.find((p) => p.id === source.academicPeriodId)
                                    return (
                                        <button
                                            key={source.id}
                                            type="button"
                                            onClick={() => handleCloneFromExisting(source.id)}
                                            disabled={cloneScheme.isPending}
                                            className="px-3 py-1.5 text-xs font-bold rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-[#19303E] dark:hover:border-emerald-400 text-slate-700 dark:text-slate-300 transition-all cursor-pointer flex items-center gap-1.5 shadow-xs"
                                        >
                                            <Sparkles className="size-3 text-amber-500" />
                                            <span>Copiar de {sourcePeriod?.name || source.name}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}

                    {/* Nombre del Esquema */}
                    <div className="space-y-1.5">
                        <Label htmlFor="scheme-name" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Nombre del Esquema <span className="text-red-500">*</span>
                        </Label>
                        <Input
                            id="scheme-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="ej. Estructura 2026 - P1"
                            className="rounded-xl"
                            required
                        />
                    </div>

                    {/* Descripción opcional */}
                    <div className="space-y-1.5">
                        <Label htmlFor="scheme-desc" className="text-xs font-bold text-slate-700 dark:text-slate-300">
                            Descripción / Criterios
                        </Label>
                        <Textarea
                            id="scheme-desc"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Instrucciones o directrices de calificación..."
                            className="text-xs rounded-xl resize-none h-16"
                        />
                    </div>

                    {/* Configuración de Escala (Heredada de la Clase - Solo Lectura) */}
                    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Calculator className="size-4 text-[#19303E] dark:text-emerald-400" />
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                    Escala de Calificación
                                </span>
                            </div>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                                Heredado de la clase
                            </span>
                        </div>

                        <div className="grid grid-cols-4 gap-2">
                            <div className="space-y-1">
                                <Label className="text-[10px] text-slate-500">
                                    Nota Mín.
                                </Label>
                                <Input
                                    disabled
                                    readOnly
                                    value={defaultScaleMin}
                                    className="rounded-lg font-bold bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 cursor-not-allowed opacity-90 text-center"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[10px] text-slate-500">
                                    Nota Máx.
                                </Label>
                                <Input
                                    disabled
                                    readOnly
                                    value={defaultScaleMax}
                                    className="rounded-lg font-bold bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 cursor-not-allowed opacity-90 text-center"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[10px] text-slate-500">
                                    Aprobatoria
                                </Label>
                                <Input
                                    disabled
                                    readOnly
                                    value={defaultPassingScore}
                                    className="rounded-lg font-bold bg-slate-100/80 dark:bg-slate-800/80 text-emerald-700 dark:text-emerald-400 cursor-not-allowed opacity-90 text-center"
                                />
                            </div>

                            <div className="space-y-1">
                                <Label className="text-[10px] text-slate-500">
                                    Decimales
                                </Label>
                                <Input
                                    disabled
                                    readOnly
                                    value={`${defaultDecimalPlaces} dec.`}
                                    className="rounded-lg font-bold bg-slate-100/80 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 cursor-not-allowed opacity-90 text-center"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Generar Ejes de Evaluación Iniciales */}
                    {evaluationCategories.length > 0 && (
                        <div className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-800">
                            <div className="space-y-0.5 max-w-[80%]">
                                <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                    <Sparkles className="size-3.5 text-amber-500" />
                                    <span>Inicializar con categorías de la clase</span>
                                </div>
                                <p className="text-[11px] text-slate-500">
                                    Crea automáticamente los ejes de evaluación (
                                    {evaluationCategories.map((c) => `${c.name} ${c.weightPercentage}%`).join(", ")}
                                    ) sumando 100%.
                                </p>
                            </div>
                            <Switch
                                checked={includeCategories}
                                onCheckedChange={setIncludeCategories}
                            />
                        </div>
                    )}

                    <DialogFooter className="pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="h-9 px-4 text-xs rounded-xl"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            disabled={createScheme.isPending}
                            className="h-9 px-5 text-xs font-bold rounded-xl !bg-[#19303E] hover:!bg-[#19303E]/90 !text-white gap-2 cursor-pointer shadow-sm"
                        >
                            <Check className="size-3.5" />
                            <span>{createScheme.isPending ? "Creando..." : "Crear estructura"}</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
