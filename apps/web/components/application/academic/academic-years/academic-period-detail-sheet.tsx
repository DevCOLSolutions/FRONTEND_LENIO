"use client"

import React from "react"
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
    Calendar,
    CalendarCheck,
    CalendarClock,
    Clock,
    Lock,
    Unlock,
    CheckCircle2,
    RotateCcw,
    Pencil,
    AlertCircle,
    CalendarRange,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import type { AcademicPeriodItem, PeriodStatus } from "@/types/academic-year"
import { calculateEstimatedWeeks } from "@/hooks/academic/use-academic-years"

function formatDisplayDateWithYear(dateStr: string | undefined): string {
    if (!dateStr) return "Sin definir"
    try {
        const [year, month, day] = dateStr.split("-")
        if (!year || !month || !day) return dateStr
        const monthNames = [
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        ]
        const mIdx = parseInt(month, 10) - 1
        const monthName = monthNames[mIdx] || month
        return `${parseInt(day, 10)} de ${monthName}, ${year}`
    } catch {
        return dateStr
    }
}

interface AcademicPeriodDetailSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    period: AcademicPeriodItem | null
    yearName?: string
    isYearActive?: boolean
    isYearClosed?: boolean
    hasActivePeriod: boolean
    onEdit: (period: AcademicPeriodItem) => void
    onStatusChange: (id: string, newStatus: PeriodStatus) => Promise<void> | void
}

export function AcademicPeriodDetailSheet({
    open,
    onOpenChange,
    period,
    yearName,
    isYearActive,
    isYearClosed,
    hasActivePeriod,
    onEdit,
    onStatusChange,
}: AcademicPeriodDetailSheetProps) {
    if (!period) return null

    const isOpen = period.status === "open"
    const isClosed = period.status === "closed"
    const weeksCount = calculateEstimatedWeeks(period.startDate, period.endDate)

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="sm:min-w-xl w-full p-0 flex flex-col gap-0 border-l border-border bg-background">
                {/* Cabecera del Sheet */}
                <SheetHeader className="">
                    <div className="flex items-start justify-between gap-3 text-left">
                        <div className="flex items-center gap-2.5">
                            <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                                <CalendarRange className="size-5" />
                            </div>
                            <div className="leading-none">
                                <SheetTitle className="">
                                    {period.name || `Periodo ${period.periodNumber}`}
                                </SheetTitle>
                                <SheetDescription className="">
                                    {yearName ? `Año escolar ${yearName}` : "Ciclo lectivo"}
                                </SheetDescription>
                            </div>
                            {isOpen ? (
                                <Badge
                                    variant="outline"
                                    className="text-xs bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1.5 py-0.5 shrink-0"
                                >
                                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    En curso
                                </Badge>
                            ) : isClosed ? (
                                <Badge variant="outline" className="text-xs text-muted-foreground border-border py-0.5 shrink-0">
                                    Cerrado
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="text-xs text-muted-foreground/70 border-border/60 py-0.5 shrink-0">
                                    Próximo
                                </Badge>
                            )}
                        </div>


                    </div>
                </SheetHeader>

                {/* Contenido con Scroll */}
                <div className="flex-1 overflow-y-auto px-6 py-3 space-y-4 text-left">
                    {/* Tarjeta 1: Ponderación Académica */}
                    <div className="rounded-lg border border-border bg-card p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-foreground">Ponderación evaluativa</span>
                            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-muted text-foreground border border-border/60">
                                {period.weightPercentage}%
                            </span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                            <div
                                className="bg-primary h-2 rounded-full transition-all duration-300"
                                style={{ width: `${Math.min(100, Math.max(0, period.weightPercentage))}%` }}
                            />
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Este periodo equivale al{' '}
                            <strong className="text-foreground font-medium">{period.weightPercentage}%</strong>{' '}
                            del año escolar completo, en todas las asignaturas.
                        </p>
                    </div>

                    {/* Tarjeta 2: Vigencia oficial */}
                    <div className="rounded-lg border border-border bg-card p-4 space-y-3">
                        <span className="text-xs font-semibold text-foreground">Vigencia y calendario oficial</span>

                        <div className="grid grid-cols-2 gap-3 text-left pt-2">
                            <div className="space-y-1">
                                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider block">
                                    Inicio oficial
                                </span>
                                <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
                                    <Calendar className="size-3.5 text-muted-foreground shrink-0" />
                                    <span>{formatDisplayDateWithYear(period.startDate)}</span>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider block">
                                    Cierre oficial
                                </span>
                                <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
                                    <CalendarCheck className="size-3.5 text-muted-foreground shrink-0" />
                                    <span>{formatDisplayDateWithYear(period.endDate)}</span>
                                </div>
                            </div>
                        </div>

                        {weeksCount > 0 && (
                            <div className="pt-2 border-t border-border flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Clock className="size-3.5 text-muted-foreground" />
                                <span>Duración estimada: <strong className="text-foreground font-medium">{weeksCount} semanas lectivas</strong></span>
                            </div>
                        )}
                    </div>

                    {/* Tarjeta 3: Límite de notas docentes (Destacada en el sheet) */}
                    <div className={cn(
                        "rounded-lg border p-4 space-y-2.5",
                        period.gradingDeadline
                            ? "border-primary/30 bg-primary/5"
                            : "border-border bg-card"
                    )}>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CalendarClock className={cn("size-4", period.gradingDeadline ? "text-primary" : "text-muted-foreground")} />
                                <span className="text-xs font-semibold text-foreground">
                                    Límite para notas docentes
                                </span>
                            </div>
                            {period.gradingDeadline ? (
                                <Badge variant="outline" className="text-[10px] bg-primary/10 text-primary border-primary/20 py-0 px-2 font-medium">
                                    Programado
                                </Badge>
                            ) : (
                                <Badge variant="outline" className="text-[10px] text-muted-foreground border-border py-0 px-2 font-normal">
                                    Sin límite
                                </Badge>
                            )}
                        </div>

                        {period.gradingDeadline ? (
                            <div className="space-y-1 pt-1">
                                <p className="text-xs font-semibold text-foreground">
                                    {formatDisplayDateWithYear(period.gradingDeadline)}
                                </p>
                                <p className="text-xs text-muted-foreground leading-relaxed">
                                    Fecha límite oficial en la plataforma para que los docentes completen, asienten y cierren las calificaciones de los estudiantes en sus respectivas asignaturas.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-1 pt-1">
                                <p className="text-xs text-muted-foreground font-normal leading-relaxed">
                                    No se ha establecido una fecha límite de cierre de notas para este periodo. Los profesores podrán calificar conforme a las directrices de la coordinación.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Tarjeta 4: Estado Operativo */}
                    <div className="rounded-lg border border-border bg-muted/20 p-3.5 text-xs space-y-1.5">
                        <div className="flex items-center gap-1.5 text-foreground font-medium">
                            <AlertCircle className="size-3.5 text-muted-foreground" />
                            <span>
                                {isOpen
                                    ? "Periodo en curso"
                                    : isClosed
                                        ? "Periodo finalizado"
                                        : "Periodo próximo a iniciar"}
                            </span>
                        </div>
                        <p className="text-muted-foreground text-[11px] leading-relaxed">
                            {isOpen
                                ? "El periodo se encuentra abierto. El registro de calificaciones y actividades académicas está disponible."
                                : isClosed
                                    ? "El periodo ha concluido oficialmente y forma parte del historial académico del ciclo escolar."
                                    : "Este periodo está en planeación. Puedes abrirlo para comenzar su ciclo lectivo y permitir el registro de notas."}
                        </p>
                    </div>
                </div>

                {/* Footer del Sheet */}
                <SheetFooter className="p-4 border-t border-border bg-card flex flex-row items-center justify-between gap-2">
                    {isYearClosed ? (
                        <div className="flex items-center justify-between w-full">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium px-2.5 py-1.5 rounded-lg bg-muted/40 border border-border">
                                <Lock className="size-3.5 text-muted-foreground" />
                                <span>Año cerrado (Solo lectura)</span>
                            </div>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                className="h-8 text-xs cursor-pointer"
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
                                onClick={() => {
                                    onOpenChange(false)
                                    onEdit(period)
                                }}
                                className="h-8 text-xs gap-1.5 cursor-pointer"
                            >
                                <Pencil className="size-3.5 text-muted-foreground" />
                                <span>Editar periodo</span>
                            </Button>

                            <div className="flex items-center gap-2">
                                {isOpen ? (
                                    <>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="sm"
                                            onClick={async () => {
                                                await onStatusChange(period.id, "upcoming")
                                                onOpenChange(false)
                                            }}
                                            className="h-8 text-xs gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground"
                                            title="Revertir periodo a estado de planeación"
                                        >
                                            <RotateCcw className="size-3.5 text-amber-600 dark:text-amber-400" />
                                            <span>Regresar a planeación</span>
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={async () => {
                                                await onStatusChange(period.id, "closed")
                                                onOpenChange(false)
                                            }}
                                            className="h-8 text-xs gap-1.5 cursor-pointer text-muted-foreground hover:text-foreground"
                                        >
                                            <Lock className="size-3.5" />
                                            <span>Cerrar periodo</span>
                                        </Button>
                                    </>
                                ) : isClosed ? (
                                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground font-medium px-2.5 py-1 rounded-md bg-muted/40 border border-border">
                                        <Lock className="size-3 text-muted-foreground" />
                                        <span>Periodo cerrado (Histórico)</span>
                                    </div>
                                ) : (
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={!isYearActive || hasActivePeriod}
                                        title={
                                            !isYearActive
                                                ? "Debes iniciar el año escolar para poder abrir un periodo."
                                                : hasActivePeriod
                                                ? "Ya existe un periodo en curso. Debes cerrarlo antes de abrir otro."
                                                : undefined
                                        }
                                        onClick={async () => {
                                            await onStatusChange(period.id, "open")
                                            onOpenChange(false)
                                        }}
                                        className="h-8 text-xs gap-1.5 cursor-pointer bg-primary text-primary-foreground font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <CheckCircle2 className="size-3.5" />
                                        <span>Abrir periodo</span>
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </SheetFooter>
            </SheetContent>
        </Sheet>
    )
}
