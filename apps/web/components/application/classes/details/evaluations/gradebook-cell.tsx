"use client"

import React, { useState, useEffect, useRef, useCallback } from "react"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"
import { Button } from "@workspace/ui/components/button"
import { Textarea } from "@workspace/ui/components/textarea"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { cn } from "@workspace/ui/lib/utils"
import { MessageSquare } from "lucide-react"

interface GradebookCellProps {
    nodeId: string
    studentId: string
    score?: number | null
    isExcused?: boolean
    feedback?: string | null
    scaleMin: number
    scaleMax: number
    passingScore: number
    decimalPlaces: number
    isReadOnly?: boolean
    isFocused?: boolean
    isSelected?: boolean
    isMultiSelected?: boolean
    isSelectionTop?: boolean
    isSelectionBottom?: boolean
    isSelectionLeft?: boolean
    isSelectionRight?: boolean
    onCellFocus?: () => void
    onCellMouseDown?: (e: React.MouseEvent) => void
    onCellMouseEnter?: () => void
    onNavigate?: (direction: "up" | "down" | "left" | "right", isShift?: boolean) => void
    onSaveGrade: (score: number | null, isExcused?: boolean, feedback?: string | null) => Promise<any> | void
    onPaste?: (clipboardText: string) => void
}

function GradebookCellComponent({
    nodeId,
    studentId,
    score,
    isExcused = false,
    feedback = null,
    scaleMin = 1.0,
    scaleMax = 5.0,
    passingScore = 3.0,
    decimalPlaces = 1,
    isReadOnly = false,
    isFocused = false,
    isSelected = false,
    isMultiSelected = false,
    isSelectionTop = false,
    isSelectionBottom = false,
    isSelectionLeft = false,
    isSelectionRight = false,
    onCellFocus,
    onCellMouseDown,
    onCellMouseEnter,
    onNavigate,
    onSaveGrade,
    onPaste,
}: GradebookCellProps) {
    const inputRef = useRef<HTMLInputElement>(null)
    const numScore = score !== null && score !== undefined && !isNaN(Number(score)) ? Number(score) : null

    const [isEditing, setIsEditing] = useState(false)
    const [localStr, setLocalStr] = useState<string>(() =>
        numScore !== null ? numScore.toFixed(decimalPlaces) : ""
    )
    const [localFeedback, setLocalFeedback] = useState<string>(feedback || "")
    const [localIsExcused, setLocalIsExcused] = useState<boolean>(isExcused)
    const [isPopoverOpen, setIsPopoverOpen] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [hasError, setHasError] = useState(false)

    // Sincronizar solo cuando el valor externo cambia y no estamos editando activamente
    useEffect(() => {
        if (!isEditing) {
            setLocalStr(numScore !== null ? numScore.toFixed(decimalPlaces) : "")
        }
        setLocalFeedback(feedback || "")
        setLocalIsExcused(Boolean(isExcused))
    }, [numScore, feedback, isExcused, decimalPlaces, isEditing])

    // Enfoque automático al navegar
    useEffect(() => {
        if (isFocused && inputRef.current && !isReadOnly) {
            inputRef.current.focus()
            inputRef.current.select()
        }
    }, [isFocused, isReadOnly])

    const handleCommit = useCallback(
        async (valStr?: string) => {
            setIsEditing(false)
            const targetStr = valStr !== undefined ? valStr : localStr
            const trimmed = targetStr.trim().replace(",", ".")

            if (trimmed === "" || localIsExcused) {
                if (localIsExcused) {
                    if (isExcused) return
                    setIsSaving(true)
                    try {
                        await onSaveGrade(null, true, localFeedback)
                    } finally {
                        setIsSaving(false)
                    }
                    return
                }

                // Borrar nota si antes había
                if (numScore !== null) {
                    setIsSaving(true)
                    try {
                        await onSaveGrade(null, false, localFeedback)
                    } finally {
                        setIsSaving(false)
                    }
                }
                return
            }

            const parsed = parseFloat(trimmed)
            if (isNaN(parsed) || parsed < scaleMin || parsed > scaleMax) {
                setHasError(true)
                // Restaurar valor previo
                setLocalStr(numScore !== null ? numScore.toFixed(decimalPlaces) : "")
                return
            }

            setHasError(false)
            // Pasar por la celda sin cambiarla no es un cambio. Se compara también con lo que se ve, que va redondeado.
            if (numScore !== null && !isExcused && (parsed === numScore || trimmed === numScore.toFixed(decimalPlaces))) return
            setIsSaving(true)
            try {
                await onSaveGrade(parsed, false, localFeedback)
            } catch {
                setHasError(true)
            } finally {
                setIsSaving(false)
            }
        },
        [localStr, localIsExcused, isExcused, localFeedback, numScore, onSaveGrade, scaleMin, scaleMax, decimalPlaces]
    )

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") {
            e.preventDefault()
            handleCommit()
            onNavigate?.("down", e.shiftKey)
        } else if (e.key === "Tab") {
            e.preventDefault()
            handleCommit()
            onNavigate?.(e.shiftKey ? "left" : "right", false)
        } else if (e.key === "ArrowUp") {
            e.preventDefault()
            handleCommit()
            onNavigate?.("up", e.shiftKey)
        } else if (e.key === "ArrowDown") {
            e.preventDefault()
            handleCommit()
            onNavigate?.("down", e.shiftKey)
        } else if (e.key === "ArrowLeft" && (inputRef.current?.selectionStart === 0 || e.shiftKey)) {
            e.preventDefault()
            handleCommit()
            onNavigate?.("left", e.shiftKey)
        } else if (
            e.key === "ArrowRight" &&
            (inputRef.current?.selectionStart === (inputRef.current?.value.length || 0) || e.shiftKey)
        ) {
            e.preventDefault()
            handleCommit()
            onNavigate?.("right", e.shiftKey)
        } else if (e.key === "Escape") {
            setIsEditing(false)
            setLocalStr(numScore !== null ? numScore.toFixed(decimalPlaces) : "")
            setHasError(false)
        }
    }

    const handleSaveFeedbackPopover = (newFeedback: string, newIsExcused: boolean) => {
        setLocalFeedback(newFeedback)
        setLocalIsExcused(newIsExcused)
        setIsPopoverOpen(false)

        if (newIsExcused) {
            onSaveGrade(null, true, newFeedback)
        } else {
            const parsed = parseFloat(localStr.trim().replace(",", "."))
            const scoreToSave = !isNaN(parsed) ? parsed : null
            onSaveGrade(scoreToSave, false, newFeedback)
        }
    }

    const hasScore = numScore !== null && !isExcused
    const isPassing = hasScore && (numScore as number) >= passingScore
    const isFailing = hasScore && (numScore as number) < passingScore

    // MODO ULTRA LIGERO DE LECTURA (Zero Overhead DOM)
    if (isReadOnly) {
        return (
            <div className="w-full h-11 flex items-center justify-center bg-slate-50/30 dark:bg-slate-950/20 select-none contain-layout">
                {isExcused ? (
                    <span className="px-2 py-0.5 text-[11px]  rounded-md bg-warning-subtle text-warning">
                        EX
                    </span>
                ) : hasScore ? (
                    <span
                        className={cn(
                            "text-xs",
                            isFailing && "text-red-600 dark:text-red-400 ",
                            isPassing && "text-slate-900 dark:text-slate-100 "
                        )}
                    >
                        {(numScore as number).toFixed(decimalPlaces)}
                    </span>
                ) : (
                    <span className="text-slate-300 dark:text-slate-700 text-xs">—</span>
                )}
            </div>
        )
    }

    const selectionShadows: string[] = []
    if (isMultiSelected && isSelected) {
        if (isSelectionTop) selectionShadows.push("inset 0 2px 0 0 rgb(16 185 129)")
        if (isSelectionBottom) selectionShadows.push("inset 0 -2px 0 0 rgb(16 185 129)")
        if (isSelectionLeft) selectionShadows.push("inset 2px 0 0 0 rgb(16 185 129)")
        if (isSelectionRight) selectionShadows.push("inset -2px 0 0 0 rgb(16 185 129)")
    }

    const optionsButton = (
        <button
            type="button"
            tabIndex={-1}
            onClick={isPopoverOpen ? undefined : () => setIsPopoverOpen(true)}
            className={cn(
                "absolute right-1 bottom-1 size-4 rounded flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 opacity-0 group-hover:opacity-100 cursor-pointer",
                isPopoverOpen && "opacity-100"
            )}
            title="Añadir observación o justificar"
        >
            <MessageSquare className="size-3" />
        </button>
    )

    return (
        <div
            className={cn(
                "group relative w-full h-11 flex items-center justify-center select-none contain-layout transition-colors",
                isSelected && !isFocused && "bg-emerald-500/15 dark:bg-emerald-500/20",
                isFocused && !isMultiSelected && "ring-2 ring-primary dark:ring-emerald-400 z-20 bg-background shadow-xs",
                isFocused && isMultiSelected && "bg-emerald-500/20 dark:bg-emerald-500/25 z-20",
                !isFocused && !isSelected && "hover:bg-muted/50 cursor-cell",
                hasError && "ring-2 ring-red-500 bg-red-50/50",
                isSaving && "opacity-75"
            )}
            style={selectionShadows.length > 0 ? { boxShadow: selectionShadows.join(", ") } : undefined}
            onClick={() => onCellFocus?.()}
            onMouseDown={(e) => {
                if (!isFocused || e.shiftKey) {
                    e.preventDefault()
                }
                onCellMouseDown?.(e)
            }}
            onMouseEnter={() => onCellMouseEnter?.()}
        >
            <div className="w-full h-full flex items-center justify-center relative">
                {isExcused ? (
                    <div
                        className="px-2 py-0.5 text-[11px]  rounded-md bg-warning-subtle text-warning cursor-pointer"
                        onClick={() => setIsPopoverOpen(true)}
                    >
                        EX
                    </div>
                ) : (
                    <input
                        ref={inputRef}
                        type="text"
                        inputMode="decimal"
                        value={localStr}
                        onFocus={() => {
                            setIsEditing(true)
                            onCellFocus?.()
                        }}
                        onMouseDown={(e) => {
                            if (!isFocused || e.shiftKey) {
                                e.preventDefault()
                            }
                            onCellMouseDown?.(e)
                        }}
                        onChange={(e) => setLocalStr(e.target.value)}
                        onBlur={() => handleCommit()}
                        onKeyDown={handleKeyDown}
                        onPaste={(e) => {
                            if (isReadOnly) return
                            const text = e.clipboardData.getData("text")
                            if (text) {
                                e.preventDefault()
                                // La tabla también escucha el pegado: sin esto se pegaría dos veces
                                e.stopPropagation()
                                // Deja de "editar" para que el valor pegado se refleje aunque la celda tenga el foco
                                setIsEditing(false)
                                onPaste?.(text)
                            }
                        }}
                        placeholder="—"
                        className={cn(
                            "w-full h-full text-center text-xs bg-transparent outline-none border-none p-0 focus:ring-0 cursor-cell",
                            isFailing && "!text-red-600 dark:!text-red-400 ",
                            isPassing && "text-slate-900 dark:text-slate-100 ",
                            !hasScore && "text-slate-400",
                            (!isFocused || isMultiSelected) && "pointer-events-none select-none"
                        )}
                    />
                )}

                {/* Indicador de feedback u observación */}
                {feedback && (
                    <span
                        className="absolute top-1 right-1 size-1.5 rounded-full bg-blue-500"
                        title={feedback}
                    />
                )}

                {/* Botón flotante para opciones de celda (Feedback / Excusado).
                    El Popover de Radix es costoso por celda, así que solo se monta cuando se abre:
                    mientras está cerrado se pinta un botón simple idéntico. */}
                {isPopoverOpen ? (
                    <Popover open onOpenChange={setIsPopoverOpen}>
                        <PopoverTrigger asChild>{optionsButton}</PopoverTrigger>
                        <PopoverContent
                            side="top"
                            align="center"
                            className="w-72 p-3 space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl rounded-lg z-50"
                        >
                            <div className="space-y-1">
                                <h4 className="text-xs dark:text-white">
                                    Detalles de la Calificación
                                </h4>
                                <p className="text-[10px] ">
                                    Rango: {scaleMin.toFixed(decimalPlaces)} — {scaleMax.toFixed(decimalPlaces)} (Aprobatorio: {passingScore.toFixed(decimalPlaces)})
                                </p>
                            </div>

                            <div className="flex items-center justify-between py-1 border-y border-slate-100 dark:border-slate-800">
                                <Label htmlFor="excused-toggle" className="text-xs ">
                                    Justificado / Exonerado (EX)
                                </Label>
                                <Switch
                                    id="excused-toggle"
                                    checked={localIsExcused}
                                    onCheckedChange={setLocalIsExcused}
                                />
                            </div>

                            <div className="space-y-1.5">
                                <Label className="text-xs  ">
                                    Observación / Retroalimentación
                                </Label>
                                <Textarea
                                    rows={2}
                                    value={localFeedback}
                                    onChange={(e) => setLocalFeedback(e.target.value)}
                                    placeholder="Escribe un comentario formativo..."
                                    className="text-xs rounded-lg"
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-1">
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="h-7 text-xs rounded-lg"
                                    onClick={() => setIsPopoverOpen(false)}
                                >
                                    Cancelar
                                </Button>
                                <Button
                                    type="button"
                                    size="sm"
                                    className="h-7 text-xs rounded-lg "
                                    onClick={() => handleSaveFeedbackPopover(localFeedback, localIsExcused)}
                                >
                                    Guardar
                                </Button>
                            </div>
                        </PopoverContent>
                    </Popover>
                ) : (
                    optionsButton
                )}
            </div>
        </div>
    )
}

export const GradebookCell = React.memo(
    GradebookCellComponent,
    (prev, next) => {
        return (
            prev.score === next.score &&
            prev.isExcused === next.isExcused &&
            prev.feedback === next.feedback &&
            prev.isReadOnly === next.isReadOnly &&
            prev.isFocused === next.isFocused &&
            prev.isSelected === next.isSelected &&
            prev.isMultiSelected === next.isMultiSelected &&
            prev.isSelectionTop === next.isSelectionTop &&
            prev.isSelectionBottom === next.isSelectionBottom &&
            prev.isSelectionLeft === next.isSelectionLeft &&
            prev.isSelectionRight === next.isSelectionRight &&
            prev.decimalPlaces === next.decimalPlaces &&
            prev.passingScore === next.passingScore &&
            prev.scaleMin === next.scaleMin &&
            prev.scaleMax === next.scaleMax
        )
    }
)
