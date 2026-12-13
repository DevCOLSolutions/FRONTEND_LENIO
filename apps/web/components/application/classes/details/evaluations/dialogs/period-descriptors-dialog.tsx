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
import { Skeleton } from "@workspace/ui/components/skeleton"
import { usePeriodDescriptors, useSavePeriodDescriptors } from "@/hooks/evaluations/use-period-descriptors"
import { PerformanceDescriptorDto, PerformanceLevelDto } from "@/types/gradebook"
import { sileo } from "sileo"
import { Award, BookOpen, Save, Sparkles, CheckCircle2, AlertCircle } from "lucide-react"

interface PeriodDescriptorsDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periodId?: string | null
    periodName?: string
    performanceLevels?: PerformanceLevelDto[]
}

const DEFAULT_LEVEL_NAMES = ["Superior", "Alto", "Básico", "Bajo"]

function getLevelBadgeStyle(levelName: string, customColor?: string) {
    if (customColor) {
        return {
            backgroundColor: `${customColor}18`,
            color: customColor,
            borderColor: `${customColor}40`,
        }
    }

    const norm = levelName.toLowerCase()
    if (norm.includes("sup")) {
        return {
            className: "bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
            dotColor: "bg-emerald-500",
        }
    }
    if (norm.includes("alt")) {
        return {
            className: "bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-800",
            dotColor: "bg-sky-500",
        }
    }
    if (norm.includes("bás") || norm.includes("bas")) {
        return {
            className: "bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
            dotColor: "bg-amber-500",
        }
    }
    return {
        className: "bg-red-50 text-red-800 border-red-300 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800",
        dotColor: "bg-red-500",
    }
}

export function PeriodDescriptorsDialog({
    open,
    onOpenChange,
    classId,
    periodId,
    periodName = "Periodo Actual",
    performanceLevels = [],
}: PeriodDescriptorsDialogProps) {
    const { data: remoteDescriptors, isLoading } = usePeriodDescriptors(classId, open ? periodId : null)
    const saveDescriptors = useSavePeriodDescriptors(classId, periodId)

    const [descriptors, setDescriptors] = useState<PerformanceDescriptorDto[]>([])

    // Inicializar o sincronizar descriptores
    useEffect(() => {
        if (!open) return

        if (remoteDescriptors && remoteDescriptors.length > 0) {
            setDescriptors(remoteDescriptors)
            return
        }

        // Si aún no hay descriptores, generar plantilla basada en los niveles de la clase
        const sourceLevels = performanceLevels.length > 0
            ? performanceLevels.map((p) => p.name)
            : DEFAULT_LEVEL_NAMES

        setDescriptors(
            sourceLevels.map((lvlName) => ({
                levelName: lvlName,
                descriptorText: "",
                recommendations: "",
            }))
        )
    }, [open, remoteDescriptors, performanceLevels])

    const handleTextChange = (
        index: number,
        field: "descriptorText" | "recommendations",
        val: string
    ) => {
        setDescriptors((prev) => {
            const next = [...prev]
            const item = { ...next[index]! }
            item[field] = val
            next[index] = item
            return next
        })
    }

    const handleSave = async () => {
        if (!periodId || periodId === "all") {
            sileo.error({
                title: "Periodo inválido",
                description: "Debes seleccionar un periodo académico específico para guardar sus descriptores.",
            })
            return
        }

        try {
            await saveDescriptors.mutateAsync({ descriptors })
            sileo.success({
                title: "Descriptores guardados",
                description: `Se actualizaron los juicios valorativos para ${periodName}.`,
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al guardar descriptores",
                description: err?.message || "Ocurrió un error al persistir los logros cualitativos.",
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl rounded-2xl p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 max-h-[90vh] flex flex-col">
                <DialogHeader className="space-y-1.5 shrink-0 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div className="flex items-center gap-2.5">
                        <div className="size-9 rounded-xl bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white flex items-center justify-center shrink-0 shadow-xs">
                            <Award className="size-5" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                Descriptores de Desempeño: {periodName}
                            </DialogTitle>
                            <DialogDescription className="text-xs text-slate-500">
                                Define los juicios valorativos y recomendaciones cualitativas que se asignarán a los estudiantes según su nivel de rendimiento en este período.
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Contenedor scrolleable con los niveles */}
                <div className="flex-1 overflow-y-auto py-3 space-y-4 pr-1">
                    {isLoading ? (
                        <div className="space-y-3">
                            <Skeleton className="h-28 w-full rounded-xl" />
                            <Skeleton className="h-28 w-full rounded-xl" />
                            <Skeleton className="h-28 w-full rounded-xl" />
                        </div>
                    ) : descriptors.length === 0 ? (
                        <div className="p-8 text-center bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
                            <AlertCircle className="size-6 text-slate-400 mx-auto mb-2" />
                            <p className="text-xs text-slate-500 font-medium">
                                No se encontraron niveles configurados para este periodo.
                            </p>
                        </div>
                    ) : (
                        descriptors.map((desc, idx) => {
                            const matchedLevel = performanceLevels.find(
                                (p) => p.name.toLowerCase() === desc.levelName.toLowerCase()
                            )
                            const badgeInfo = getLevelBadgeStyle(desc.levelName, matchedLevel?.colorHex)

                            return (
                                <div
                                    key={desc.levelName}
                                    className="p-4 rounded-xl border border-slate-200/90 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/25 space-y-3 transition-all hover:border-slate-300 dark:hover:border-slate-700"
                                >
                                    {/* Cabecera del Nivel */}
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className={`text-xs font-bold px-2.5 py-0.5 rounded-lg border gap-1.5 ${badgeInfo.className || ""}`}
                                                style={matchedLevel?.colorHex ? badgeInfo : undefined}
                                            >
                                                <span className={`size-2 rounded-full ${badgeInfo.dotColor || "bg-current"}`} />
                                                <span>Desempeño {desc.levelName}</span>
                                            </Badge>

                                            {matchedLevel && (
                                                <span className="text-[11px] text-muted-foreground font-mono">
                                                    (Rango: {matchedLevel.minScore} — {matchedLevel.maxScore})
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Campo: Juicio Valorativo / Logro */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                            Juicio Valorativo / Logro del Período
                                        </label>
                                        <Textarea
                                            value={desc.descriptorText || ""}
                                            onChange={(e) => handleTextChange(idx, "descriptorText", e.target.value)}
                                            placeholder={`Describe las competencias y conocimientos alcanzados por el estudiante en nivel ${desc.levelName}...`}
                                            className="min-h-[70px] text-xs resize-y rounded-lg bg-background"
                                        />
                                    </div>

                                    {/* Campo: Recomendaciones / Plan de Refuerzo */}
                                    <div className="space-y-1">
                                        <label className="text-[11px] font-medium text-muted-foreground">
                                            Recomendaciones o Plan de Refuerzo / Superación (Opcional)
                                        </label>
                                        <Textarea
                                            value={desc.recommendations || ""}
                                            onChange={(e) => handleTextChange(idx, "recommendations", e.target.value)}
                                            placeholder="Acciones pedagógicas de mejora, compromisos o sugerencias de refuerzo..."
                                            className="min-h-[50px] text-xs resize-y rounded-lg bg-background"
                                        />
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>

                <DialogFooter className="pt-3 gap-2 shrink-0 border-t border-slate-100 dark:border-slate-800 justify-between sm:justify-between">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        className="h-8 text-xs rounded-xl"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        size="sm"
                        disabled={saveDescriptors.isPending || isLoading || descriptors.length === 0}
                        onClick={handleSave}
                        className="h-8 px-4 text-xs rounded-xl bg-gradient-to-r from-[#19303E] to-[#1D5969] text-white gap-1.5 shadow-xs font-bold hover:opacity-90"
                    >
                        <Save className="size-3.5" />
                        <span>{saveDescriptors.isPending ? "Guardando..." : "Guardar Descriptores"}</span>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
