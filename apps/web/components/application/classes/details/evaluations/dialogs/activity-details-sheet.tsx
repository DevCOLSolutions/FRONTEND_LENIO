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
import { Calendar, ClipboardCheck, FileText, FolderTree, Trash2, type LucideIcon } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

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
    students = [],
    gradesMap,
    passingScore = 3.0,
    scaleMin = 1.0,
    scaleMax = 5.0,
    decimalPlaces = 1,
    onDeleteRequest,
}: ActivityDetailsSheetProps) {
    const deleteNode = useDeleteEvaluationNode(classId)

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

    const dueDateLabel = activity.dueDate
        ? new Date(activity.dueDate).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })
        : null

    // Ubicación de la actividad dentro de la estructura: eje > instrumento > actividad
    const path: { icon: LucideIcon; kind: string; name: string; weight?: number }[] = [
        { icon: FolderTree, kind: "Eje", name: activity.rootGroupName },
        ...(activity.subgroupName ? [{ icon: ClipboardCheck, kind: "Instrumento", name: activity.subgroupName }] : []),
        {
            icon: FileText,
            kind: "Actividad",
            name: activity.name,
            weight: activity.localWeightPercentage > 0 ? activity.localWeightPercentage : undefined,
        },
    ]

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
                <SheetHeader className="border-b border-border px-6 py-4">
                    <SheetTitle className="text-lg">{activity.name}</SheetTitle>
                    <SheetDescription className="flex items-center gap-1.5">
                        {dueDateLabel ? (
                            <>
                                <Calendar className="size-4 shrink-0" />
                                <span>Fecha de entrega: {dueDateLabel}</span>
                            </>
                        ) : (
                            <span>Sin fecha de entrega</span>
                        )}
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                    <section className="space-y-3">
                        <h3 className="text-sm font-medium text-foreground">Ubicación</h3>
                        <ol className="space-y-1">
                            {path.map((node, depth) => {
                                const Icon = node.icon
                                const isCurrent = depth === path.length - 1
                                return (
                                    <li key={`${node.kind}-${node.name}`} style={{ marginLeft: depth * 16 }}>
                                        <div
                                            className={cn(
                                                "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm",
                                                isCurrent ? "bg-muted font-medium text-foreground" : "text-muted-foreground",
                                                depth > 0 && "border-l-2 border-border pl-3"
                                            )}
                                        >
                                            <Icon className="size-4 shrink-0" />
                                            <span className="min-w-0 flex-1 truncate" title={node.name}>
                                                {node.name}
                                            </span>
                                            <span className="shrink-0 text-xs font-normal text-muted-foreground">{node.kind}</span>
                                            {node.weight !== undefined && (
                                                <Badge variant="secondary">{node.weight}%</Badge>
                                            )}
                                        </div>
                                    </li>
                                )
                            })}
                        </ol>
                    </section>

                    {activity.description && (
                        <section className="space-y-2">
                            <h3 className="text-sm font-medium text-foreground">Pautas y criterios</h3>
                            <p className="whitespace-pre-wrap text-sm text-muted-foreground">{activity.description}</p>
                        </section>
                    )}

                    {stats && (
                        <section className="space-y-3">
                            <h3 className="text-sm font-medium text-foreground">Rendimiento del grupo</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <div className="rounded-lg border border-border p-3">
                                    <p className="text-xs text-muted-foreground">Promedio</p>
                                    <p className="text-2xl font-semibold text-foreground">
                                        {stats.average !== null ? stats.average.toFixed(decimalPlaces) : "—"}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        Escala {scaleMin.toFixed(1)} a {scaleMax.toFixed(1)}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-border p-3">
                                    <p className="text-xs text-muted-foreground">Aprobación</p>
                                    <p className="text-2xl font-semibold text-foreground">
                                        {stats.totalEvaluated > 0 ? `${stats.passingPercentage}%` : "—"}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {stats.passingCount} aprueban, {stats.failingCount} no
                                    </p>
                                </div>
                                <div className="rounded-lg border border-border p-3">
                                    <p className="text-xs text-muted-foreground">Nota más alta</p>
                                    <p className="text-lg font-semibold text-foreground">
                                        {stats.highest !== null ? stats.highest.toFixed(decimalPlaces) : "—"}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-border p-3">
                                    <p className="text-xs text-muted-foreground">Nota más baja</p>
                                    <p className="text-lg font-semibold text-foreground">
                                        {stats.lowest !== null ? stats.lowest.toFixed(decimalPlaces) : "—"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between rounded-lg border border-border px-3 py-2.5 text-sm">
                                <span className="text-muted-foreground">Estudiantes calificados</span>
                                <span className="font-medium text-foreground">
                                    {stats.totalEvaluated} de {students.length}
                                    {stats.excusedCount > 0 ? ` · ${stats.excusedCount} excusados` : ""}
                                </span>
                            </div>
                        </section>
                    )}
                </div>

                <SheetFooter className="flex-row items-center justify-between gap-2 border-t border-border px-6 py-4">
                    {activity.originalCol ? (
                        <Button
                            type="button"
                            variant="outline"
                            className="h-10 px-4 text-sm text-destructive hover:text-destructive"
                            onClick={handleDelete}
                            disabled={deleteNode.isPending}
                        >
                            <Trash2 className="size-4" />
                            Eliminar actividad
                        </Button>
                    ) : (
                        <span />
                    )}
                    <Button type="button" variant="outline" className="h-10 px-4 text-sm" onClick={() => onOpenChange(false)}>
                        Cerrar
                    </Button>
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
