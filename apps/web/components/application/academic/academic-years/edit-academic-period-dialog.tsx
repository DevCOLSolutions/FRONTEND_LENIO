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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    CalendarRange,
    Clock,
    Lock,
    Unlock,
    CheckCircle2,
    Calendar,
    Percent,
} from "lucide-react"
import { DatePicker } from "@/components/ui/date-picker"
import { cn } from "@workspace/ui/lib/utils"
import type { AcademicPeriodItem, PeriodStatus } from "@/types/academic-year"
import { sileo } from "sileo"

interface EditAcademicPeriodDialogProps {
    period: AcademicPeriodItem | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onSave: (updatedPeriod: AcademicPeriodItem) => Promise<void> | void
    isSaving?: boolean
    isYearActive?: boolean
    isYearClosed?: boolean
}

export function EditAcademicPeriodDialog({
    period,
    open,
    onOpenChange,
    onSave,
    isSaving = false,
    isYearActive = true,
    isYearClosed = false,
}: EditAcademicPeriodDialogProps) {
    const [name, setName] = useState("")
    const [weightPercentage, setWeightPercentage] = useState<number>(25)
    const [status, setStatus] = useState<PeriodStatus>("upcoming")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")
    const [gradingDeadline, setGradingDeadline] = useState<string | undefined>("")
    const [isSubmitting, setIsSubmitting] = useState(false)

    useEffect(() => {
        if (period && open) {
            setName(period.name || "")
            setWeightPercentage(Number(period.weightPercentage) || 0)
            setStatus(period.status || "upcoming")
            setStartDate(period.startDate || "")
            setEndDate(period.endDate || "")
            setGradingDeadline(period.gradingDeadline || "")
        }
    }, [period, open])

    if (!period) return null

    const handleFormSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (isYearClosed) {
            sileo.error({
                title: "Año escolar cerrado",
                description: "No se pueden editar periodos en un año escolar cerrado.",
            })
            return
        }

        const trimmedName = name.trim()
        if (!trimmedName) {
            sileo.error({ title: "El nombre del periodo es obligatorio" })
            return
        }

        const numWeight = Number(weightPercentage)
        if (isNaN(numWeight) || numWeight <= 0) {
            sileo.error({
                title: "Ponderación inválida",
                description: "La ponderación del periodo debe ser un valor mayor a 0%.",
            })
            return
        }

        if (numWeight > 100) {
            sileo.error({
                title: "Ponderación excedida",
                description: "La ponderación del periodo no puede superar el 100%.",
            })
            return
        }

        if (!startDate || !endDate) {
            sileo.error({
                title: "Fechas obligatorias",
                description: "Debes definir la fecha de inicio y la fecha de fin del periodo.",
            })
            return
        }

        if (new Date(startDate) > new Date(endDate)) {
            sileo.error({
                title: "Rango de fechas inválido",
                description: "La fecha de inicio no puede ser posterior a la fecha de fin.",
            })
            return
        }

        const updated: AcademicPeriodItem = {
            ...period,
            name: trimmedName,
            weightPercentage: numWeight,
            status,
            startDate,
            endDate,
            gradingDeadline: gradingDeadline?.trim() ? gradingDeadline : undefined,
        }

        try {
            setIsSubmitting(true)
            await onSave(updated)
            onOpenChange(false)
        } catch {
            // Manejo por el caller o toast
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="min-w-lg ">
                <DialogHeader className="">


                    <DialogTitle className="">
                        Editar "{period.name}"
                    </DialogTitle>

                    <DialogDescription className="">
                        Modifica la información fundamental del periodo académico.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleFormSubmit} noValidate className="space-y-4 mt-5">
                    {/* Sección 1: Datos Básicos y Ponderación */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="sm:col-span-2 space-y-1.5">
                            <Label className="">Nombre del periodo</Label>
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Ej: Primer Periodo"
                                className=""
                                required
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="">Ponderación (%)</Label>
                            <div className="relative">
                                <Input
                                    type="number"
                                    min="0"
                                    max="100"
                                    step="any"
                                    value={weightPercentage}
                                    onChange={(e) => setWeightPercentage(parseFloat(e.target.value) || 0)}
                                    className="pr-6"
                                    required
                                />
                                <span className="absolute right-2.5 top-2 text-xs text-muted-foreground font-mono">
                                    %
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Sección 2: Fechas del Periodo */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 pb-5">
                        <div className="space-y-1.5">
                            <Label className="">Fecha de inicio</Label>
                            <DatePicker
                                value={startDate}
                                onChange={(val) => setStartDate(val || "")}

                                placeholder="Inicio del periodo"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <Label className="">Fecha de cierre</Label>
                            <DatePicker
                                value={endDate}
                                onChange={(val) => setEndDate(val || "")}

                                placeholder="Cierre del periodo"
                            />
                        </div>

                    </div>

                    <DialogFooter className="flex items-center justify-between">
                        {isYearClosed ? (
                            <div className="flex items-center justify-between w-full">
                                <span className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                                    <Lock className="size-3.5 text-muted-foreground" />
                                    Año cerrado (Modo solo lectura)
                                </span>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onOpenChange(false)}
                                >
                                    Cerrar
                                </Button>
                            </div>
                        ) : (
                            <>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => onOpenChange(false)}
                                    disabled={isSubmitting || isSaving}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={isSubmitting || isSaving}
                                >
                                    {isSubmitting || isSaving ? "Guardando..." : "Guardar cambios"}
                                </Button>
                            </>
                        )}
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
