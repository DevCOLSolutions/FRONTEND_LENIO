"use client"

import React, { useState, useEffect } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { sileo } from "sileo"
import {
    Plus,
    Trash2,
    AlertCircle,
    CheckCircle2,
    Calendar,
    Grid2x2Check,
} from "lucide-react"
import type { CalendarType, AcademicCalendarPeriodTemplateItem } from "@/types/academic-year"
import {
    useWorkspaceCalendarTemplate,
    useSaveWorkspaceCalendarTemplate,
} from "@/hooks/academic/use-academic-years"

interface ConfigureWorkspaceCalendarTemplateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSaved?: () => void
}

export function ConfigureWorkspaceCalendarTemplateDialog({
    open,
    onOpenChange,
    onSaved,
}: ConfigureWorkspaceCalendarTemplateDialogProps) {
    const { template, isLoading, refetch } = useWorkspaceCalendarTemplate()
    const saveTemplateMutation = useSaveWorkspaceCalendarTemplate()

    const [name, setName] = useState("Plantilla Institucional Oficial")
    const [description, setDescription] = useState("")
    const [calendarType, setCalendarType] = useState<CalendarType>("A")
    const [periods, setPeriods] = useState<AcademicCalendarPeriodTemplateItem[]>([
        { name: "Primer Periodo", periodNumber: 1, weightPercentage: 25, gradingDaysAfterEnd: 5 },
        { name: "Segundo Periodo", periodNumber: 2, weightPercentage: 25, gradingDaysAfterEnd: 5 },
        { name: "Tercer Periodo", periodNumber: 3, weightPercentage: 25, gradingDaysAfterEnd: 5 },
        { name: "Cuarto Periodo", periodNumber: 4, weightPercentage: 25, gradingDaysAfterEnd: 5 },
    ])

    useEffect(() => {
        if (template && open) {
            setName(template.name || "Plantilla Institucional Oficial")
            setDescription(template.description || "")
            setCalendarType(template.calendarType || "A")
            if (template.periods && template.periods.length > 0) {
                setPeriods(template.periods.map(p => ({ ...p })))
            }
        }
    }, [template, open])

    const totalWeight = periods.reduce((sum, p) => sum + (Number(p.weightPercentage) || 0), 0)
    const isWeightValid = Math.abs(totalWeight - 100) < 0.01

    const handleDistributeEvenly = () => {
        if (periods.length === 0) return
        const evenWeight = Math.floor(100 / periods.length)
        const remainder = 100 - (evenWeight * periods.length)

        setPeriods(prev =>
            prev.map((p, index) => ({
                ...p,
                weightPercentage: index === 0 ? evenWeight + remainder : evenWeight,
            }))
        )
    }

    const handleAddPeriod = () => {
        const nextNumber = periods.length + 1
        const ordinalNames = ["Primer", "Segundo", "Tercer", "Cuarto", "Quinto", "Sexto", "Séptimo", "Octavo"]
        const periodName = `${ordinalNames[nextNumber - 1] || `${nextNumber}°`} Periodo`

        setPeriods(prev => [
            ...prev,
            {
                name: periodName,
                periodNumber: nextNumber,
                weightPercentage: 0,
                gradingDaysAfterEnd: 5,
            },
        ])
    }

    const handleRemovePeriod = (index: number) => {
        if (periods.length <= 1) {
            sileo.error({
                title: "La plantilla debe contener al menos un periodo.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        setPeriods(prev =>
            prev
                .filter((_, i) => i !== index)
                .map((p, idx) => ({ ...p, periodNumber: idx + 1 }))
        )
    }

    const handleUpdatePeriod = (
        index: number,
        field: keyof AcademicCalendarPeriodTemplateItem,
        val: string | number
    ) => {
        setPeriods(prev => {
            const current = prev[index]
            if (!current) return prev
            const next = [...prev]
            next[index] = {
                ...current,
                [field]: val,
            }
            return next
        })
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!name.trim()) {
            sileo.error({
                title: "El nombre de la plantilla es obligatorio.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (!isWeightValid) {
            sileo.error({
                title: "Ponderación inválida",
                description: `La suma de ponderaciones de los periodos debe ser exactamente 100% (actual: ${totalWeight}%).`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        try {
            await saveTemplateMutation.mutateAsync({
                name: name.trim(),
                description: description.trim() || null,
                calendarType,
                totalWeeks: null,
                periods: periods.map((p, idx) => ({
                    name: p.name,
                    periodNumber: idx + 1,
                    weightPercentage: Number(p.weightPercentage),
                    targetWeeks: null,
                    gradingDaysAfterEnd: Number(p.gradingDaysAfterEnd) || 5,
                })),
            })

            sileo.success({
                title: "Plantilla institucional guardada",
                description: "Se ha actualizado la plantilla de temporalidad oficial de tu workspace.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })

            refetch()
            onSaved?.()
            onOpenChange(false)
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al guardar plantilla institucional"
            sileo.error({
                title: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="min-w-xl max-w-xl rounded-lg">
                <DialogHeader>
                    <DialogTitle>
                        Configurar Plantilla Institucional de Periodos
                    </DialogTitle>
                    <DialogDescription>
                        Define la estructura estándar oficial de tu colegio (nombres y ponderaciones) para adaptarla a cualquier año escolar.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} noValidate className="mt-3 space-y-5 w-full">
                    {/* Parámetros Generales */}
                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Nombre de la plantilla</Label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Ej: Plantilla Oficial Colegio"
                            className="w-full"
                            required
                        />
                    </div>

                    {/* Resumen de Ponderación y Acción de Balanceo */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-border bg-muted/20">
                        <div className="flex items-center gap-2">
                            {isWeightValid ? (
                                <Badge className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 text-xs gap-1">
                                    <CheckCircle2 className="size-3.5" />
                                    Total: 100%
                                </Badge>
                            ) : (
                                <Badge className="bg-destructive/15 text-destructive border-destructive/30 text-xs gap-1">
                                    <AlertCircle className="size-3.5" />
                                    Total: {totalWeight}% (Faltan {100 - totalWeight}%)
                                </Badge>
                            )}
                        </div>

                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleDistributeEvenly}
                                className="h-7 text-xs gap-1 cursor-pointer"
                            >
                                <Grid2x2Check className="size-3" />
                                Balancear equitativamente
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                onClick={handleAddPeriod}
                                className="h-7 text-xs gap-1 text-primary hover:text-primary cursor-pointer"
                            >
                                <Plus className="size-3.5" />
                                Añadir periodo
                            </Button>
                        </div>
                    </div>

                    {/* Lista de Periodos */}
                    <div className="space-y-2.5">
                        <Label className="text-xs font-medium">
                            Estructura de Periodos
                        </Label>

                        <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                            {periods.map((period, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2.5 p-2.5 rounded-lg border border-border bg-card hover:border-border/80 transition-colors"
                                >
                                    <div className="size-6 rounded bg-primary/10 text-primary text-xs font-semibold flex items-center justify-center shrink-0">
                                        {index + 1}
                                    </div>

                                    <div className="flex-1 min-w-[160px]">
                                        <Input
                                            value={period.name}
                                            onChange={(e) => handleUpdatePeriod(index, "name", e.target.value)}
                                            placeholder="Nombre del periodo"
                                            className=""
                                        />
                                    </div>

                                    <div className="w-28 shrink-0">
                                        <div className="relative">
                                            <Input
                                                type="number"
                                                min={0}
                                                max={100}
                                                step="any"
                                                value={period.weightPercentage}
                                                onChange={(e) => handleUpdatePeriod(index, "weightPercentage", Number(e.target.value))}
                                                className="pr-6 text-right font-mono"
                                            />
                                            <span className="absolute right-2 top-2 text-[10px] text-muted-foreground pointer-events-none">
                                                %
                                            </span>
                                        </div>
                                    </div>

                                    <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleRemovePeriod(index)}
                                        className="size-8 text-muted-foreground hover:text-destructive shrink-0 cursor-pointer"
                                        title="Eliminar periodo"
                                    >
                                        <Trash2 className="size-3.5" />
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <DialogFooter className="flex items-center justify-between sm:justify-end gap-2 pt-2 border-t border-border">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-xs cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            disabled={saveTemplateMutation.isPending || !isWeightValid}
                            className="text-xs cursor-pointer"
                        >
                            <Calendar className="size-3.5" />
                            {saveTemplateMutation.isPending ? "Guardando..." : "Guardar plantilla institucional"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
