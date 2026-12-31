"use client"

import React from "react"
import type { GradebookCellEntry, GradebookStudent } from "@/types/gradebook"
import { formatPercent, type DisplayCol } from "./gradebook-calculations"
import { getNodeColorTheme } from "./gradebook-layout"
import { GradebookCell } from "./gradebook-cell"
import { RecoveredMark } from "./recovered-mark"
import { GradebookStudentRowHeader } from "./gradebook-summary-column"
import { cn } from "@workspace/ui/lib/utils"

// COMPONENTE DE FILA MEMOIZADO: Evita re-renderizar todas las filas cuando solo se edita una celda
export interface RowSelectionInfo {
    minCol: number
    maxCol: number
    isTopRow: boolean
    isBottomRow: boolean
    isMulti: boolean
}

interface GradebookRowProps {
    student: GradebookStudent
    index: number
    displayColumns: DisplayCol[]
    /** Solo las notas de este estudiante (referencia estable mientras no cambien) */
    grades: Map<string, GradebookCellEntry>
    /** Solo los aportes calculados de este estudiante */
    summaries: Map<string, number | null>
    finalAverage: number | null
    /** Qué porcentaje del periodo ya tiene nota */
    gradedPercentage: number
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    isReadOnly: boolean
    focusedColIndex: number | null
    selectionInfo: RowSelectionInfo | null
    // Callbacks estables: reciben el índice de fila, así no se crea un closure nuevo por fila
    onCellFocus: (rowIndex: number, colIndex: number) => void
    onCellMouseDown?: (rowIndex: number, colIndex: number, e: React.MouseEvent) => void
    onCellMouseEnter?: (rowIndex: number, colIndex: number) => void
    onNavigate: (rowIndex: number, colIndex: number, dir: "up" | "down" | "left" | "right", isShift?: boolean) => void
    onSaveGrade: (nodeId: string, studentId: string, score: number | null, isExcused?: boolean, feedback?: string | null) => void
    onPasteAtCell?: (rowIndex: number, colIndex: number, clipboardText: string) => void
    onOpenObservation?: (student: GradebookStudent) => void
    observation?: string | null
    hasRootGroups?: boolean
    /** Solo a quien puede recuperar el periodo. */
    onOpenRecovery?: (student: GradebookStudent) => void
}

function GradebookRowComponent({
    student,
    index,
    displayColumns,
    grades,
    summaries,
    finalAverage,
    gradedPercentage,
    scaleMin,
    scaleMax,
    passingScore,
    decimalPlaces,
    isReadOnly,
    focusedColIndex,
    selectionInfo,
    onCellFocus,
    onCellMouseDown,
    onCellMouseEnter,
    onNavigate,
    onSaveGrade,
    onPasteAtCell,
    onOpenObservation,
    observation,
    hasRootGroups = false,
    onOpenRecovery,
}: GradebookRowProps) {
    const isPartial = gradedPercentage < 100
    return (
        <tr className="h-9 hover:bg-muted/40 transition-colors">
            {/* Columna fija: Información del estudiante */}
            <td
                className="p-0 sticky left-0 z-20 bg-background border-b border-r border-border overflow-hidden"
                style={{ width: "var(--student-col)", minWidth: "var(--student-col)", maxWidth: "var(--student-col)" }}
            >
                <GradebookStudentRowHeader
                    student={student}
                    index={index}
                    definitiveScore={finalAverage}
                    passingScore={passingScore}
                    decimalPlaces={decimalPlaces}
                    onOpenObservation={onOpenObservation}
                    observation={observation}
                />
            </td>

            {/* Celdas de Calificaciones y Columnas Resumen por Componente */}
            {displayColumns.length === 0 ? (
                <td
                    key={`empty_single_cell_${student.id}`}
                    className="h-9 text-center text-muted-foreground/60 text-xs select-none p-0 bg-muted/5 border-b border-r border-border"
                >
                    —
                </td>
            ) : (
                displayColumns.map((col, cIdx) => {
                    if (col.type === "EmptyGroup") {
                        return (
                            <td
                                key={`empty_cell_${col.id}_${student.id}`}
                                className="h-9 text-center text-muted-foreground text-xs select-none p-0 overflow-hidden border-b border-r border-border"
                            >
                                —
                            </td>
                        )
                    }

                    // 📊 Columna de Resumen / Subtotal del Nodo No-Leaf (Instrumento o Eje)
                    if (col.type === "ComponentSummary" || col.type === "SubgroupSummary") {
                        const weightedPoints = summaries.get(`${col.id}_${student.id}`)
                        const compWeight = col.localWeightPercentage ?? 100
                        const theme = getNodeColorTheme(col.colorHex)
                        const isSubgroup = col.type === "SubgroupSummary"

                        return (
                            <td
                                key={`${col.id}_${student.id}`}
                                className="w-[72px] min-w-[72px] max-w-[72px] h-9 text-center  select-none p-0 overflow-hidden border-b border-r border-border"
                                style={theme.columnBgStyle}
                            >
                                <div className="w-full h-full flex items-center justify-center">
                                    {weightedPoints !== null && weightedPoints !== undefined ? (
                                        <span
                                            className=" text-xs tracking-tight"
                                            style={theme.textStyle}
                                            title={
                                                isSubgroup
                                                    ? `Aporte ponderado en ${col.subgroupName}: +${weightedPoints.toFixed(decimalPlaces)} pts (${formatPercent(Number(compWeight))})`
                                                    : `Aporte ponderado acumulado en ${col.rootGroupName}: +${weightedPoints.toFixed(decimalPlaces)} pts (${formatPercent(Number(compWeight))})`
                                            }
                                        >
                                            {weightedPoints.toFixed(decimalPlaces)}
                                        </span>
                                    ) : (
                                        <span className="opacity-35 font-normal text-xs" style={theme.textStyle}>—</span>
                                    )}
                                </div>
                            </td>
                        )
                    }

                    // Búsqueda ultra rápida en Map O(1)
                    const entry =
                        grades.get(`${col.id}_${student.id}`) ||
                        (col.originalCol?.id ? grades.get(`${col.originalCol.id}_${student.id}`) : undefined) ||
                        (student.studentId ? grades.get(`${col.id}_${student.studentId}`) : undefined)

                    const isFocused = focusedColIndex === cIdx
                    const isCellSelected = Boolean(
                        selectionInfo &&
                        cIdx >= selectionInfo.minCol &&
                        cIdx <= selectionInfo.maxCol &&
                        col.type === "Leaf"
                    )
                    const isSelectionTop = Boolean(isCellSelected && selectionInfo?.isTopRow)
                    const isSelectionBottom = Boolean(isCellSelected && selectionInfo?.isBottomRow)
                    const isSelectionLeft = Boolean(isCellSelected && cIdx === selectionInfo?.minCol)
                    const isSelectionRight = Boolean(isCellSelected && cIdx === selectionInfo?.maxCol)
                    const isMultiSelected = Boolean(isCellSelected && selectionInfo?.isMulti)

                    return (
                        <td
                            key={`${col.id}_${student.id}`}
                            className="h-8 p-0 border-b border-r border-border overflow-hidden"
                        >
                            <GradebookCell
                                nodeId={col.id}
                                studentId={student.id}
                                score={entry?.score}
                                isExcused={entry?.isExcused}
                                feedback={entry?.feedback}
                                scaleMin={scaleMin}
                                scaleMax={scaleMax}
                                passingScore={passingScore}
                                decimalPlaces={decimalPlaces}
                                isReadOnly={isReadOnly}
                                isFocused={isFocused}
                                isSelected={isCellSelected}
                                isMultiSelected={isMultiSelected}
                                isSelectionTop={isSelectionTop}
                                isSelectionBottom={isSelectionBottom}
                                isSelectionLeft={isSelectionLeft}
                                isSelectionRight={isSelectionRight}
                                onCellFocus={() => onCellFocus(index - 1, cIdx)}
                                onCellMouseDown={(e) => onCellMouseDown?.(index - 1, cIdx, e)}
                                onCellMouseEnter={() => onCellMouseEnter?.(index - 1, cIdx)}
                                onNavigate={(dir, isShift) => onNavigate(index - 1, cIdx, dir, isShift)}
                                onSaveGrade={(score, isExcused, feedback) =>
                                    onSaveGrade(col.id, student.id, score, isExcused, feedback)
                                }
                                onPaste={(text) => onPasteAtCell?.(index - 1, cIdx, text)}
                            />
                        </td>
                    )
                })
            )}

            {/* Columna Definitiva: promedio ponderado de lo ya calificado */}
            {hasRootGroups && (
                <td
                    className="w-20 min-w-[80px] max-w-[80px] h-9 p-0 text-center select-none overflow-hidden border-b border-r border-border bg-muted/20"
                    style={{ width: "80px", minWidth: "80px", maxWidth: "80px" }}
                >
                    <div className="w-full h-full flex flex-col items-center justify-center px-1">
                        {finalAverage !== null && finalAverage !== undefined && !isNaN(finalAverage) ? (
                            <span
                                className={cn(
                                    "text-xs font-semibold tabular-nums",
                                    finalAverage >= passingScore ? "text-foreground" : "text-destructive font-bold"
                                )}
                                title={student.recovery || !isPartial ? undefined : `Promedio de lo calificado hasta ahora: ${formatPercent(gradedPercentage)} del periodo`}
                            >
                                {finalAverage.toFixed(decimalPlaces)}
                                <RecoveredMark recovery={student.recovery} finalGrade={finalAverage} decimals={decimalPlaces} />
                            </span>
                        ) : (
                            <span className="text-muted-foreground/40 text-xs font-normal">—</span>
                        )}
                        {finalAverage !== null && isPartial && !onOpenRecovery && (
                            <span className="text-[10px] leading-tight text-muted-foreground">{Math.floor(gradedPercentage)}% evaluado</span>
                        )}
                        {onOpenRecovery && (
                            <button
                                type="button"
                                onClick={() => onOpenRecovery(student)}
                                aria-label={`Recuperación de ${student.fullName}`}
                                className="cursor-pointer text-[10px] leading-tight text-primary hover:underline"
                            >
                                {student.recovery ? "Editar" : "Recuperación"}
                            </button>
                        )}
                    </div>
                </td>
            )}

                    </tr>
    )
}

export const GradebookRow = React.memo(GradebookRowComponent, (prev, next) => {
    const prevSel = prev.selectionInfo
    const nextSel = next.selectionInfo
    const isSelEqual =
        (!prevSel && !nextSel) ||
        (Boolean(prevSel) &&
            Boolean(nextSel) &&
            prevSel!.minCol === nextSel!.minCol &&
            prevSel!.maxCol === nextSel!.maxCol &&
            prevSel!.isTopRow === nextSel!.isTopRow &&
            prevSel!.isBottomRow === nextSel!.isBottomRow &&
            prevSel!.isMulti === nextSel!.isMulti)

    if (
        prev.student.id === next.student.id &&
        prev.student.recovery === next.student.recovery &&
        prev.student.finalGrade === next.student.finalGrade &&
        prev.onOpenRecovery === next.onOpenRecovery &&
        prev.finalAverage === next.finalAverage &&
        prev.gradedPercentage === next.gradedPercentage &&
        prev.isReadOnly === next.isReadOnly &&
        prev.focusedColIndex === next.focusedColIndex &&
        isSelEqual &&
        prev.decimalPlaces === next.decimalPlaces &&
        prev.displayColumns === next.displayColumns &&
        prev.index === next.index &&
        prev.grades === next.grades &&
        prev.summaries === next.summaries &&
        prev.passingScore === next.passingScore &&
        prev.scaleMin === next.scaleMin &&
        prev.scaleMax === next.scaleMax &&
        prev.onCellFocus === next.onCellFocus &&
        prev.onCellMouseDown === next.onCellMouseDown &&
        prev.onCellMouseEnter === next.onCellMouseEnter &&
        prev.onNavigate === next.onNavigate &&
        prev.onSaveGrade === next.onSaveGrade &&
        prev.onPasteAtCell === next.onPasteAtCell &&
        prev.observation === next.observation &&
        prev.hasRootGroups === next.hasRootGroups &&
        prev.onOpenObservation === next.onOpenObservation
    ) {
        return true
    }
    return false
})
