"use client"

import React, { useMemo } from "react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from "@workspace/ui/components/sheet"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
    GradebookColumn,
    GradebookStudent,
    GradebookCellEntry,
} from "@/types/gradebook"
import { useDeleteEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { sileo } from "sileo"
import {
    Calendar,
    FolderTree,
    TrendingUp,
    Award,
    Users,
    Trash2,
    FileText,
    Percent,
} from "lucide-react"

interface ActivityDetailsSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId?: string | null
    activity: {
        id: string
        name: string
        index: number
        rootGroupName: string
        subgroupName?: string | null
        localWeightPercentage: number
        globalWeightPercentage?: number
        dueDate?: string | null
        description?: string | null
        colorHex?: string
        parentColorHex?: string
        originalCol?: GradebookColumn
    } | null
    columns?: GradebookColumn[]
    students: GradebookStudent[]
    gradesMap: Map<string, GradebookCellEntry>
    passingScore?: number
    scaleMin?: number
    scaleMax?: number
    decimalPlaces?: number
    onDeleteRequest?: (col: GradebookColumn) => void
}

export function ActivityDetailsSheet({
    open,
    onOpenChange,
    classId,
    schemeId,
    activity,
    columns = [],
    students = [],
    gradesMap,
    passingScore = 3.0,
    scaleMin = 1.0,
    scaleMax = 5.0,
    decimalPlaces = 1,
    onDeleteRequest,
}: ActivityDetailsSheetProps) {
    const deleteNode = useDeleteEvaluationNode(classId)

    // Determinar el color del padre (instrumento o eje contenedor)
    const parentColor = useMemo(() => {
        if (!activity) return "#19303E"
        if (activity.parentColorHex) return activity.parentColorHex
        if (activity.colorHex) return activity.colorHex
        if (activity.originalCol && columns.length > 0) {
            const pId = activity.originalCol.parentNodeId || activity.originalCol.parentId
            const pCol = columns.find((c) => c.id === pId || c.publicId === pId || c.nodeId === pId)
            if (pCol) return (pCol as any).color || pCol.colorHex || "#19303E"
        }
        return "#19303E"
    }, [activity, columns])

    // Métricas estadísticas en tiempo real del grupo en esta actividad
    const stats = useMemo(() => {
        if (!activity) return null

        const validScores: number[] = []
        let excusedCount = 0
        let pendingCount = 0

        for (const student of students) {
            const entry =
                gradesMap.get(`${activity.id}_${student.id}`) ||
                (activity.originalCol?.id ? gradesMap.get(`${activity.originalCol.id}_${student.id}`) : undefined) ||
                (student.studentId ? gradesMap.get(`${activity.id}_${student.studentId}`) : undefined)

            if (entry?.isExcused) {
                excusedCount++
            } else if (entry && entry.score !== null && entry.score !== undefined) {
                validScores.push(Number(entry.score))
            } else {
                pendingCount++
            }
        }

        const totalEvaluated = validScores.length
        if (totalEvaluated === 0) {
            return {
                average: null,
                highest: null,
                lowest: null,
                passingCount: 0,
                failingCount: 0,
                excusedCount,
                pendingCount,
                totalEvaluated,
                passingPercentage: 0,
            }
        }

        const sum = validScores.reduce((a, b) => a + b, 0)
        const average = Number((sum / totalEvaluated).toFixed(decimalPlaces))
        const highest = Math.max(...validScores)
        const lowest = Math.min(...validScores)
        const passingCount = validScores.filter((s) => s >= passingScore).length
        const failingCount = validScores.filter((s) => s < passingScore).length
        const passingPercentage = Math.round((passingCount / totalEvaluated) * 100)

        return {
            average,
            highest,
            lowest,
            passingCount,
            failingCount,
            excusedCount,
            pendingCount,
            totalEvaluated,
            passingPercentage,
        }
    }, [activity, students, gradesMap, passingScore, decimalPlaces])

    if (!activity) return null

    const handleDelete = async () => {
        if (!activity.originalCol) return
        if (onDeleteRequest) {
            onDeleteRequest(activity.originalCol)
            return
        }

        try {
            await deleteNode.mutateAsync({
                schemeId: schemeId || "",
                nodeId: activity.originalCol.id,
            })
            sileo.success({
                title: "Actividad eliminada",
                description: `"${activity.name}" fue removida de la planilla.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al eliminar",
                description: err?.message || "No se pudo eliminar la actividad.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-md p-0 flex flex-col bg-background border-l border-border shadow-2xl"
            >
                {/* CABECERA DEL DRAWER */}
                <SheetHeader className="p-6 pb-4 border-b border-border space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Badge resaltado con esmero y sutilmente con el color del contenedor padre */}
                        <Badge
                            variant="outline"
                            className="text-xs font-medium px-2.5 py-0.5 rounded-md gap-1.5 border transition-colors shadow-2xs"
                            style={{
                                backgroundColor: `${parentColor}14`,
                                borderColor: `${parentColor}35`,
                                color: "inherit",
                            }}
                        >
                            <span
                                className="size-2 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
                                style={{ backgroundColor: parentColor }}
                            />
                            <span className="text-foreground">Actividad #{activity.index}</span>
                        </Badge>

                        {/* Nombre del instrumento o contenedor */}
                        {(activity.subgroupName || activity.rootGroupName) && (
                            <Badge
                                variant="secondary"
                                className="text-xs font-normal text-muted-foreground px-2 py-0.5 rounded-md"
                            >
                                {activity.subgroupName || activity.rootGroupName}
                            </Badge>
                        )}

                        {activity.dueDate && (
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground ml-auto">
                                <Calendar className="size-3.5" />
                                <span>
                                    {new Date(activity.dueDate).toLocaleDateString("es-CO", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })}
                                </span>
                            </div>
                        )}
                    </div>

                    <SheetTitle className="text-lg font-semibold text-foreground leading-snug">
                        {activity.name}
                    </SheetTitle>

                    <SheetDescription className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <FolderTree className="size-3.5 shrink-0" style={{ color: parentColor }} />
                        <span>
                            {activity.rootGroupName}
                            {activity.subgroupName ? ` ➜ ${activity.subgroupName}` : ""}
                        </span>
                    </SheetDescription>
                </SheetHeader>

                {/* CUERPO CON ESTADÍSTICAS Y DETALLES */}
                <div className="flex-1 overflow-y-auto px-6 space-y-5">
                    {/* Tarjeta de Ponderación con acento sutil */}
                    <div className="p-3.5 bg-muted/20 rounded-lg border border-border flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div
                                className="size-8 rounded-md flex items-center justify-center shrink-0 border"
                                style={{
                                    backgroundColor: `${parentColor}14`,
                                    borderColor: `${parentColor}30`,
                                    color: parentColor,
                                }}
                            >
                                <Percent className="size-3.5" />
                            </div>
                            <div>
                                <div className="text-xs font-medium text-foreground">
                                    Promedio Equitativo
                                </div>
                                <div className="text-[11px] text-muted-foreground">
                                    Aporta  a {activity.subgroupName || activity.rootGroupName}
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Descripción o Criterios */}
                    {activity.description && (
                        <div className="space-y-1.5 p-3 bg-muted/20 rounded-lg border border-border">
                            <div className="text-xs font-medium text-foreground flex items-center gap-1.5">
                                <FileText className="size-3.5 text-muted-foreground" />
                                <span>Pautas y Criterios de Evaluación</span>
                            </div>
                            <p className="text-xs text-muted-foreground whitespace-pre-wrap leading-relaxed">
                                {activity.description}
                            </p>
                        </div>
                    )}

                    {/* ESTADÍSTICAS DEL GRUPO */}
                    <div className="space-y-3">
                        <div className="text-xs font-medium text-foreground">
                            Rendimiento del Grupo
                        </div>

                        {stats && (
                            <div className="grid grid-cols-2 gap-2.5">
                                {/* Promedio general */}
                                <div className="p-3 rounded-lg bg-background border border-border space-y-1">
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                                        <TrendingUp className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                        <span>Promedio</span>
                                    </div>
                                    <div className="text-2xl font-semibold text-foreground tracking-tight">
                                        {stats.average !== null ? stats.average.toFixed(decimalPlaces) : "—"}
                                    </div>
                                    <div className="text-[10px] text-muted-foreground">
                                        Escala: {scaleMin.toFixed(1)} — {scaleMax.toFixed(1)}
                                    </div>
                                </div>

                                {/* % Aprobación */}
                                <div className="p-3 rounded-lg bg-background border border-border space-y-1">
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                                        <Award className="size-3.5 text-amber-500" />
                                        <span>Aprobación</span>
                                    </div>
                                    <div className="text-2xl font-semibold text-emerald-600 dark:text-emerald-400 tracking-tight">
                                        {stats.totalEvaluated > 0 ? `${stats.passingPercentage}%` : "—"}
                                    </div>
                                    <div className="text-[10px] text-muted-foreground">
                                        {stats.passingCount} aprobados / {stats.failingCount} reprobados
                                    </div>
                                </div>

                                {/* Nota más alta */}
                                <div className="p-3 rounded-lg bg-background border border-border space-y-1">
                                    <div className="text-[11px] font-medium text-muted-foreground">
                                        🌟 Nota Más Alta
                                    </div>
                                    <div className="text-lg font-semibold text-foreground">
                                        {stats.highest !== null ? stats.highest.toFixed(decimalPlaces) : "—"}
                                    </div>
                                </div>

                                {/* Nota más baja */}
                                <div className="p-3 rounded-lg bg-background border border-border space-y-1">
                                    <div className="text-[11px] font-medium text-muted-foreground">
                                        ⚠️ Nota Más Baja
                                    </div>
                                    <div className="text-lg font-semibold text-foreground">
                                        {stats.lowest !== null ? stats.lowest.toFixed(decimalPlaces) : "—"}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Cobertura de calificaciones */}
                        {stats && (
                            <div className="p-2.5 bg-muted/20 rounded-lg border border-border flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2 text-muted-foreground font-normal">
                                    <Users className="size-3.5" />
                                    <span>Estudiantes Calificados:</span>
                                </div>
                                <span className="font-medium text-foreground">
                                    {stats.totalEvaluated} / {students.length}
                                    {stats.excusedCount > 0 ? ` (${stats.excusedCount} excusados)` : ""}
                                </span>
                            </div>
                        )}
                    </div>
                </div>

                {/* PIE DEL DRAWER CON ACCIONES */}
                <SheetFooter className="p-4 border-t border-border flex gap-2">
                    <div className="flex w-full items-center justify-end gap-2">
                        {activity.originalCol && (
                            <Button
                                type="button"
                                variant="destructive"
                                size="sm"
                                onClick={handleDelete}
                                disabled={deleteNode.isPending}
                                className=" cursor-pointer gap-1.5"
                            >
                                <Trash2 className="size-3.5" />
                                <span>Eliminar Actividad</span>
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className=""
                        >
                            Cerrar
                        </Button>
                    </div>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
