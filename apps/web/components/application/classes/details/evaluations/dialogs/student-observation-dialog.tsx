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
import { Badge } from "@workspace/ui/components/badge"
import { Textarea } from "@workspace/ui/components/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { useSavePeriodObservations } from "@/hooks/evaluations/use-period-observations"
import { GradebookStudent, PerformanceLevelDto, PerformanceDescriptorDto } from "@/types/gradebook"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { useIsConsultingClass } from "@/store/class-store"
import { MessageSquareText, Save, ChevronLeft, ChevronRight, BookOpen, Award, Sparkles, MessageSquare } from "lucide-react"

interface StudentObservationDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periodId?: string | null
    periodName?: string
    student: GradebookStudent | null
    studentsList?: GradebookStudent[]
    onSelectStudent?: (student: GradebookStudent) => void
    definitiveScore?: number | null
    decimalPlaces?: number
    performanceLevels?: PerformanceLevelDto[]
    descriptors?: PerformanceDescriptorDto[]
    initialObservation?: string | null
    onObservationSaved?: (studentId: string, observation: string) => void
}

export function StudentObservationDialog({
    open,
    onOpenChange,
    classId,
    periodId,
    periodName = "Periodo Actual",
    student,
    studentsList = [],
    onSelectStudent,
    definitiveScore,
    decimalPlaces = 1,
    performanceLevels = [],
    descriptors = [],
    initialObservation,
    onObservationSaved,
}: StudentObservationDialogProps) {
    const isConsulting = useIsConsultingClass()
    const saveObservations = useSavePeriodObservations(classId, periodId)
    const [observationText, setObservationText] = useState("")

    useEffect(() => {
        if (open && student) {
            setObservationText(initialObservation || student.observation || student.teacherObservation || "")
        }
    }, [open, student, initialObservation])

    if (!student) return null

    // Encontrar índice actual en la lista para navegación
    const currentIndex = studentsList.findIndex((s) => s.id === student.id)
    const hasPrev = currentIndex > 0
    const hasNext = currentIndex >= 0 && currentIndex < studentsList.length - 1

    const handlePrev = () => {
        if (hasPrev && onSelectStudent) {
            const prev = studentsList[currentIndex - 1]!
            onSelectStudent(prev)
        }
    }

    const handleNext = () => {
        if (hasNext && onSelectStudent) {
            const next = studentsList[currentIndex + 1]!
            onSelectStudent(next)
        }
    }

    // Nivel alcanzado por el estudiante según su nota definitiva
    const scoreVal = definitiveScore ?? student.definitiveScore ?? student.finalScore ?? student.finalGrade ?? null
    const matchedLevel = scoreVal !== null && scoreVal !== undefined
        ? performanceLevels.find((lvl) => scoreVal >= lvl.minScore && scoreVal <= lvl.maxScore)
        : null

    const matchedDescriptor = matchedLevel
        ? descriptors.find((d) => d.levelName.toLowerCase() === matchedLevel.name.toLowerCase())
        : null

    const initials = `${student.firstName?.[0] || ""}${student.lastName?.[0] || ""}`.toUpperCase() || "E"

    const handleSave = async () => {
        if (!periodId || periodId === "all") {
            notify.error("Elige un periodo", "Debes estar en un periodo específico para registrar la observación.")
            return
        }

        const trimmed = observationText.trim()
        try {
            await saveObservations.mutateAsync({
                observations: [{ studentId: student.id, observation: trimmed }],
            })
            notify.success("Guardamos la observación", `Se registró la nota cualitativa para ${student.fullName}.`, { icon: <MessageSquare className="size-5 text-primary" /> })
            onObservationSaved?.(student.id, trimmed)
            onOpenChange(false)
        } catch (err: any) {
            notify.error("No pudimos guardar", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-lg rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
                <DialogHeader className="space-y-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                            <div className="size-8 rounded-xl bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white flex items-center justify-center shrink-0">
                                <MessageSquareText className="size-4" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                                    Observación del Estudiante
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500">
                                    Nota pedagógica cualitativa para {periodName}
                                </DialogDescription>
                            </div>
                        </div>

                        {/* Navegación rápida entre estudiantes */}
                        {studentsList.length > 1 && (
                            <div className="flex items-center gap-1">
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={!hasPrev || saveObservations.isPending}
                                    onClick={handlePrev}
                                    className="size-7 rounded-lg"
                                    title="Estudiante anterior"
                                >
                                    <ChevronLeft className="size-4" />
                                </Button>
                                <span className="text-[10px] font-mono text-muted-foreground px-1">
                                    {currentIndex + 1}/{studentsList.length}
                                </span>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    disabled={!hasNext || saveObservations.isPending}
                                    onClick={handleNext}
                                    className="size-7 rounded-lg"
                                    title="Siguiente estudiante"
                                >
                                    <ChevronRight className="size-4" />
                                </Button>
                            </div>
                        )}
                    </div>
                </DialogHeader>

                {/* Tarjeta del Estudiante */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                    <div className="flex items-center gap-3 min-w-0">
                        <Avatar className="size-9 rounded-xl border border-slate-200 dark:border-slate-700 shrink-0">
                            <AvatarImage src={student.avatarUrl} alt={student.fullName} />
                            <AvatarFallback className="text-xs font-bold bg-[#19303E] text-white">
                                {initials}
                            </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                {student.fullName}
                            </p>
                            {student.studentCode && (
                                <p className="text-[10px] text-muted-foreground font-mono">
                                    Cód: {student.studentCode}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Definitiva y Nivel */}
                    {scoreVal !== null && scoreVal !== undefined && (
                        <div className="flex items-center gap-2 shrink-0">
                            {matchedLevel && (
                                <Badge
                                    variant="secondary"
                                    className="text-[10px] font-bold px-2 py-0.5 rounded-md"
                                    style={matchedLevel.colorHex ? { backgroundColor: `${matchedLevel.colorHex}20`, color: matchedLevel.colorHex } : undefined}
                                >
                                    {matchedLevel.name}
                                </Badge>
                            )}
                            <div className="px-2 py-1 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-black text-xs">
                                {scoreVal.toFixed(decimalPlaces)}
                            </div>
                        </div>
                    )}
                </div>

                {/* Juicio Valorativo / Logro Institucional si está disponible */}
                {matchedDescriptor?.descriptorText && (
                    <div className="p-3 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/40 space-y-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-800 dark:text-emerald-300">
                            <Sparkles className="size-3.5" />
                            <span>Logro del Período ({matchedLevel?.name || "Asignado"})</span>
                        </div>
                        <p className="text-[11px] text-emerald-900/90 dark:text-emerald-200/90 leading-relaxed italic">
                            "{matchedDescriptor.descriptorText}"
                        </p>
                    </div>
                )}

                {/* Campo de Observación del Profesor */}
                <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-800 dark:text-slate-200 flex items-center justify-between">
                        <span>Nota u Observación Personal del Profesor</span>
                        <span className="text-[10px] text-muted-foreground font-normal">
                            Aparece en el boletín / consolidado
                        </span>
                    </label>
                    <Textarea
                        value={observationText}
                        onChange={(e) => setObservationText(e.target.value)}
                        placeholder={isConsulting ? "Sin observación" : "Escribe comentarios formativos, compromisos, aspectos a destacar o notas de seguimiento..."}
                        className="min-h-[110px] text-xs resize-y rounded-xl bg-background"
                        autoFocus
                        readOnly={isConsulting}
                    />
                </div>

                <DialogFooter className="pt-2 gap-2 justify-between sm:justify-between">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 text-xs rounded-xl"
                    >
                        Cerrar
                    </Button>
                    {!isConsulting && <Button
                        type="button"
                        size="sm"
                        disabled={saveObservations.isPending}
                        onClick={handleSave}
                        className="h-8 px-4 text-xs rounded-xl bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white gap-1.5 font-bold shadow-xs hover:opacity-90"
                    >
                        <Save className="size-3.5" />
                        <span>{saveObservations.isPending ? "Guardando..." : "Guardar Observación"}</span>
                    </Button>}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
