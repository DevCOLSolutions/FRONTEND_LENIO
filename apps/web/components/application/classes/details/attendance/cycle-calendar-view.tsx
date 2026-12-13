"use client"

import { useState, useMemo } from "react"
import { useClassPeriodCycleCalendar } from "@/hooks/classes/use-class-cycle"
import {
    DAYS_OF_WEEK_MAP,
    CYCLE_DAYS_MAP,
    AcademicPeriodOption,
} from "@/types/schedule-cycles"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    CalendarDays,
    CheckCircle2,
    Clock,
    AlertCircle,
    Calendar,
    DoorOpen,
    ClipboardList,
    Edit3,
    Sparkles,
    Filter,
} from "lucide-react"
import { RecordAttendanceModalData } from "./record-attendance-dialog"

interface CycleCalendarViewProps {
    classId: string
    periods: AcademicPeriodOption[]
    selectedPeriodId: string
    onSelectPeriodId: (periodId: string) => void
    onOpenRecordAttendance: (modalData: RecordAttendanceModalData) => void
    onOpenScheduleModal?: () => void
    onOpenCycleConfigModal?: () => void
    onQuickAttendanceToday?: () => void
    onNavigateToCycleConfig?: () => void
    onNavigateToSchedule?: () => void
}

export default function CycleCalendarView({
    classId,
    periods,
    selectedPeriodId,
    onSelectPeriodId,
    onOpenRecordAttendance,
    onOpenScheduleModal,
    onOpenCycleConfigModal,
    onQuickAttendanceToday,
    onNavigateToCycleConfig,
}: CycleCalendarViewProps) {
    const { data: calendarData, isLoading } = useClassPeriodCycleCalendar(classId, selectedPeriodId)
    const [monthFilter, setMonthFilter] = useState<string>("all")
    const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "completed">("all")

    const currentPeriod = useMemo(() => {
        return periods.find((p) => p.id === selectedPeriodId) || periods[0]
    }, [periods, selectedPeriodId])

    const periodStartDate = currentPeriod?.startDate || (calendarData?.startDate ? calendarData.startDate.split("T")[0] : null)
    const periodEndDate = currentPeriod?.endDate || (calendarData?.endDate ? calendarData.endDate.split("T")[0] : null)

    // Asegurar que los eventos comiencen y terminen exactamente según las fechas del período
    // y SOLAMENTE mostrar las clases o los días en los que el maestro asignó horario a esta clase
    const periodDays = useMemo(() => {
        const rawDays = calendarData?.days ?? []
        return rawDays.filter((d) => {
            if (periodStartDate && d.date < periodStartDate) return false
            if (periodEndDate && d.date > periodEndDate) return false
            // Solamente deben aparecer los días con franjas horarias asignadas a esta clase
            return Boolean(d.scheduleSlots && d.scheduleSlots.length > 0)
        })
    }, [calendarData, periodStartDate, periodEndDate])

    // Obtener meses presentes en el calendario delimitado
    const availableMonths = useMemo(() => {
        const monthMap = new Map<string, string>()
        periodDays.forEach((d) => {
            const [year, month] = d.date.split("-")
            const key = `${year}-${month}`
            if (!monthMap.has(key) && year && month) {
                const dateObj = new Date(Number(year), Number(month) - 1, 1)
                const label = dateObj.toLocaleDateString("es-CO", { month: "long", year: "numeric" })
                monthMap.set(key, label.charAt(0).toUpperCase() + label.slice(1))
            }
        })
        return Array.from(monthMap.entries()).map(([value, label]) => ({ value, label }))
    }, [periodDays])

    // Filtrar días
    const filteredDays = useMemo(() => {
        return periodDays.filter((d) => {
            // Filtro por mes
            if (monthFilter !== "all") {
                const [year, month] = d.date.split("-")
                const key = `${year}-${month}`
                if (key !== monthFilter) return false
            }

            // Filtro por estado
            if (statusFilter === "pending") {
                const hasPending = d.scheduleSlots.length > 0 && !d.attendanceSession
                return hasPending
            }
            if (statusFilter === "completed") {
                const isComplete = Boolean(d.attendanceSession)
                return isComplete
            }

            return true
        })
    }, [periodDays, monthFilter, statusFilter])

    // Estadísticas globales del período
    const stats = useMemo(() => {
        let totalSlotsCount = 0
        let completedSessionsCount = 0
        let totalPresentStudents = 0
        let totalStudentSlots = 0

        periodDays.forEach((d) => {
            if (d.cycleDayNumber !== null && !d.isException) {
                totalSlotsCount += d.scheduleSlots.length
            }
            if (d.attendanceSession) {
                completedSessionsCount++
                const present = d.attendanceSession.statusCounts?.["PRESENT"] ?? 0
                const total = d.attendanceSession.totalStudents || 0
                totalPresentStudents += present
                totalStudentSlots += total
            }
        })

        const pendingCount = Math.max(0, totalSlotsCount - completedSessionsCount)
        const averageAttendance = totalStudentSlots > 0
            ? Math.round((totalPresentStudents / totalStudentSlots) * 100)
            : 100

        return {
            totalDays: periodDays.filter((d) => d.cycleDayNumber !== null).length,
            totalSlots: totalSlotsCount,
            completedSessions: completedSessionsCount,
            pendingSessions: pendingCount,
            averageAttendance,
        }
    }, [periodDays])

    return (
        <div className="flex flex-col gap-6">
            {/* Header del Calendario y Acciones */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-primary/5 via-primary/10 to-transparent border border-primary/20 shadow-xs">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                        <CalendarDays className="size-5 text-primary" />
                        <h3 className="font-semibold text-base text-foreground">
                            Calendario Lectivo del Ciclo Rotativo
                        </h3>
                        {calendarData?.initialDayNumber && (
                            <Badge variant="outline" className="text-xs bg-background">
                                Inició en {CYCLE_DAYS_MAP[calendarData.initialDayNumber] || `Día ${calendarData.initialDayNumber}`}
                            </Badge>
                        )}
                        {periodStartDate && periodEndDate && (
                            <Badge variant="outline" className="text-xs bg-background/80 text-foreground border-primary/30 gap-1 py-0.5">
                                <Calendar className="size-3 text-primary" />
                                {periodStartDate} al {periodEndDate}
                            </Badge>
                        )}
                    </div>
                    <p className="text-xs text-muted-foreground max-w-2xl">
                        Proyección dinámica de las clases basada en el ciclo rotativo de 5 días. Consulta el avance y registra asistencia por sesión.
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap shrink-0">
                    {/* Selector de período */}
                    <Select value={selectedPeriodId} onValueChange={onSelectPeriodId}>
                        <SelectTrigger className="w-[160px] bg-background">
                            <SelectValue placeholder="Período" />
                        </SelectTrigger>
                        <SelectContent>
                            {periods.map((p) => (
                                <SelectItem key={p.id} value={p.id}>
                                    {p.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Botón Editar Horario */}
                    {onOpenScheduleModal && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onOpenScheduleModal}
                            className="text-xs h-9 gap-1.5 bg-background shadow-2xs"
                        >
                            <Clock className="size-3.5 text-primary" />
                            Editar Horario
                        </Button>
                    )}

                    {/* Botón Ciclo y Festivos */}
                    {onOpenCycleConfigModal && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={onOpenCycleConfigModal}
                            className="text-xs h-9 gap-1.5 bg-background shadow-2xs"
                        >
                            <Calendar className="size-3.5 text-primary" />
                            Ciclo y Festivos
                        </Button>
                    )}

                    {/* Botón Tomar Asistencia Hoy */}
                    {onQuickAttendanceToday && (
                        <Button
                            size="sm"
                            onClick={onQuickAttendanceToday}
                            className="text-xs h-9 gap-1.5 shadow-2xs"
                        >
                            <ClipboardList className="size-3.5" />
                            Tomar Asistencia Hoy
                        </Button>
                    )}
                </div>
            </div>

            {/* Tarjetas de Estadísticas del Período */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl border bg-card flex flex-col gap-1 shadow-xs">
                    <span className="text-xs text-muted-foreground font-medium">Días lectivos ciclo</span>
                    <span className="text-2xl font-bold text-foreground">{stats.totalDays}</span>
                    <span className="text-[11px] text-muted-foreground">Programados en {currentPeriod?.name || "el período"}</span>
                </div>

                <div className="p-4 rounded-2xl border bg-card flex flex-col gap-1 shadow-xs">
                    <span className="text-xs text-muted-foreground font-medium">Sesiones tomadas</span>
                    <span className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
                        {stats.completedSessions}
                    </span>
                    <span className="text-[11px] text-muted-foreground">Con asistencia registrada</span>
                </div>

                <div className="p-4 rounded-2xl border bg-card flex flex-col gap-1 shadow-xs">
                    <span className="text-xs text-muted-foreground font-medium">Sesiones pendientes</span>
                    <span className="text-2xl font-bold text-amber-600 dark:text-amber-400">
                        {stats.pendingSessions}
                    </span>
                    <span className="text-[11px] text-muted-foreground">Por registrar asistencia</span>
                </div>

                <div className="p-4 rounded-2xl border bg-card flex flex-col gap-1 shadow-xs">
                    <span className="text-xs text-muted-foreground font-medium">Promedio de asistencia</span>
                    <span className="text-2xl font-bold text-foreground">
                        {stats.completedSessions > 0 ? `${stats.averageAttendance}%` : "—"}
                    </span>
                    <span className="text-[11px] text-muted-foreground">Presentes vs inscritos</span>
                </div>
            </div>

            {/* Barra de Filtros y Navegación de Mes */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-xl border bg-card">
                <div className="flex items-center gap-2 flex-wrap">
                    <Filter className="size-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-foreground">Filtrar por:</span>

                    {/* Filtro Mes */}
                    <Select value={monthFilter} onValueChange={setMonthFilter}>
                        <SelectTrigger className="w-[160px] bg-background">
                            <SelectValue placeholder="Todos los meses" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos los meses</SelectItem>
                            {availableMonths.map((m) => (
                                <SelectItem key={m.value} value={m.value}>
                                    {m.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Filtro Estado */}
                    <Select value={statusFilter} onValueChange={(val) => setStatusFilter(val as "all" | "pending" | "completed")}>
                        <SelectTrigger className="w-[150px] bg-background">
                            <SelectValue placeholder="Estado de sesión" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todas las sesiones</SelectItem>
                            <SelectItem value="pending">Solo pendientes</SelectItem>
                            <SelectItem value="completed">Solo tomadas</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <div className="text-xs text-muted-foreground">
                    Mostrando <span className="font-semibold text-foreground">{filteredDays.length}</span> días
                </div>
            </div>

            {/* Listado / Agenda de Días Lectivos Proyectados */}
            {isLoading ? (
                <div className="space-y-3">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <Skeleton key={i} className="h-24 rounded-2xl" />
                    ))}
                </div>
            ) : periodDays.length === 0 ? (
                <div className="p-12 border border-dashed rounded-2xl text-center space-y-4 bg-card/50">
                    <Sparkles className="size-10 text-muted-foreground/40 mx-auto" />
                    <div className="space-y-1">
                        <h4 className="text-base font-semibold text-foreground">
                            El ciclo de este período aún no ha sido proyectado
                        </h4>
                        <p className="text-xs text-muted-foreground max-w-md mx-auto">
                            Configura la fecha de inicio y el día base del ciclo en la pestaña de Configuración para generar el calendario lectivo.
                        </p>
                    </div>
                    {onNavigateToCycleConfig && (
                        <Button size="sm" onClick={onNavigateToCycleConfig} className="gap-2">
                            <Calendar className="size-4" />
                            Configurar Ciclo
                        </Button>
                    )}
                </div>
            ) : filteredDays.length === 0 ? (
                <div className="p-8 border border-dashed rounded-xl text-center space-y-2">
                    <AlertCircle className="size-6 text-muted-foreground/40 mx-auto" />
                    <p className="text-xs text-muted-foreground">
                        No hay días coincidentes con los filtros seleccionados.
                    </p>
                </div>
            ) : (
                <div className="space-y-3">
                    {filteredDays.map((day) => {
                        const dayOfWeekName = DAYS_OF_WEEK_MAP[day.dayOfWeek] || `Día ${day.dayOfWeek}`
                        const hasSlots = day.scheduleSlots && day.scheduleSlots.length > 0
                        const isCompleted = Boolean(day.attendanceSession)

                        // Formateo de fecha
                        const dateParts = day.date.split("-")
                        const dateObj = new Date(Number(dateParts[0]), Number(dateParts[1]) - 1, Number(dateParts[2]))
                        const formattedDayMonth = dateObj.toLocaleDateString("es-CO", {
                            day: "numeric",
                            month: "short",
                        })

                        return (
                            <div
                                key={day.date}
                                className={`flex flex-col md:flex-row md:items-center justify-between p-4 rounded-2xl border transition-all duration-200 bg-card gap-4 shadow-xs ${
                                    day.isException && day.exceptionAction === 1
                                        ? "border-amber-500/20 bg-amber-500/5 dark:bg-amber-950/10"
                                        : isCompleted
                                        ? "border-emerald-500/20 hover:border-emerald-500/40"
                                        : hasSlots
                                        ? "border-border hover:border-primary/40"
                                        : "opacity-60 border-border/60"
                                }`}
                            >
                                {/* Columna Izquierda: Fecha, Día y Badge del Ciclo */}
                                <div className="flex items-center gap-3.5 min-w-[220px]">
                                    <div className="size-12 rounded-xl bg-muted/70 border flex flex-col items-center justify-center shrink-0">
                                        <span className="text-[10px] uppercase font-semibold text-muted-foreground">
                                            {dayOfWeekName.substring(0, 3)}
                                        </span>
                                        <span className="text-base font-bold text-foreground leading-none">
                                            {dateParts[2]}
                                        </span>
                                    </div>

                                    <div className="space-y-0.5 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className="text-sm font-semibold text-foreground">
                                                {dayOfWeekName} {formattedDayMonth}
                                            </span>

                                            {/* Badge del ciclo o excepción */}
                                            {day.isException ? (
                                                day.exceptionAction === 1 ? (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10px] bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/30"
                                                    >
                                                        Festivo / Corre Ciclo
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10px] bg-blue-500/10 text-blue-700 dark:text-blue-400 border-blue-500/30"
                                                    >
                                                        {CYCLE_DAYS_MAP[day.cycleDayNumber ?? 1] || `Día ${day.cycleDayNumber}`} (Forzado)
                                                    </Badge>
                                                )
                                            ) : day.cycleDayNumber ? (
                                                <Badge
                                                    variant="secondary"
                                                    className="text-[11px] font-semibold bg-primary/10 text-primary border-primary/20"
                                                >
                                                    {CYCLE_DAYS_MAP[day.cycleDayNumber] || `Día ${day.cycleDayNumber}`}
                                                </Badge>
                                            ) : (
                                                <Badge variant="outline" className="text-[10px] text-muted-foreground">
                                                    No lectivo
                                                </Badge>
                                            )}
                                        </div>

                                        {day.isException && day.exceptionReason && (
                                            <p className="text-xs text-amber-700 dark:text-amber-400 italic truncate">
                                                {day.exceptionReason}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Columna Central: Franjas Horarias del Día */}
                                <div className="flex-1 min-w-0">
                                    {!hasSlots ? (
                                        <span className="text-xs text-muted-foreground/70 italic">
                                            {day.isException && day.exceptionAction === 1
                                                ? "Sin clases por día no lectivo"
                                                : "No hay franjas horarias configuradas para este día del ciclo"}
                                        </span>
                                    ) : (
                                        <div className="flex flex-wrap items-center gap-2">
                                            {day.scheduleSlots.map((slot) => {
                                                const startFmt = slot.startTime.substring(0, 5)
                                                const endFmt = slot.endTime.substring(0, 5)

                                                return (
                                                    <div
                                                        key={slot.id}
                                                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-muted/50 border text-xs font-medium"
                                                    >
                                                        <Clock className="size-3 text-primary shrink-0" />
                                                        <span className="font-mono">{startFmt} - {endFmt}</span>
                                                        {slot.room && (
                                                            <>
                                                                <span className="text-muted-foreground">•</span>
                                                                <DoorOpen className="size-3 text-muted-foreground shrink-0" />
                                                                <span className="text-muted-foreground truncate max-w-[90px]">
                                                                    {slot.room}
                                                                </span>
                                                            </>
                                                        )}
                                                    </div>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>

                                {/* Columna Derecha: Estado de Asistencia y Acción */}
                                <div className="flex items-center gap-3 shrink-0 self-end md:self-auto">
                                    {isCompleted ? (
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className="gap-1.5 py-1 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border-emerald-500/30 text-xs font-normal"
                                            >
                                                <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                <span>
                                                    {day.attendanceSession?.statusCounts?.["PRESENT"] ?? 0}/
                                                    {day.attendanceSession?.totalStudents ?? 0} presentes
                                                </span>
                                            </Badge>

                                            <Button
                                                variant="outline"
                                                size="sm"
                                                className="h-8 text-xs gap-1.5 hover:border-primary/40"
                                                onClick={() =>
                                                    onOpenRecordAttendance({
                                                        date: day.date,
                                                        dayOfWeek: day.dayOfWeek,
                                                        cycleDayNumber: day.cycleDayNumber,
                                                        academicPeriodPublicId: selectedPeriodId,
                                                        academicPeriodName: currentPeriod?.name,
                                                        slot: day.scheduleSlots[0] ?? null,
                                                        existingSession: day.attendanceSession,
                                                    })
                                                }
                                            >
                                                <Edit3 className="size-3" />
                                                Editar Asistencia
                                            </Button>
                                        </div>
                                    ) : hasSlots ? (
                                        <Button
                                            size="sm"
                                            className="h-8 text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90"
                                            onClick={() =>
                                                onOpenRecordAttendance({
                                                    date: day.date,
                                                    dayOfWeek: day.dayOfWeek,
                                                    cycleDayNumber: day.cycleDayNumber,
                                                    academicPeriodPublicId: selectedPeriodId,
                                                    academicPeriodName: currentPeriod?.name,
                                                    slot: day.scheduleSlots[0] ?? null,
                                                    existingSession: null,
                                                })
                                            }
                                        >
                                            <ClipboardList className="size-3.5" />
                                            Tomar Asistencia
                                        </Button>
                                    ) : null}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
