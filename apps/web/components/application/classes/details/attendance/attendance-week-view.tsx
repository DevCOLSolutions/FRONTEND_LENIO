"use client"

import { useMemo, useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { CalendarOff, CalendarRange, Check, ChevronLeft, ChevronRight, ClipboardList, Clock, ListChecks, Settings2 } from "lucide-react"
import { useToday } from "@/hooks/use-today"
import { useClassAttendanceWeek, useLoadAttendanceSession } from "@/hooks/classes/use-class-attendance-week"
import { formatDateRange } from "@/lib/dateFormat"
import { NO_PERIOD_COLOR, periodColor, type PeriodColor } from "@/lib/period-colors"
import {
    AcademicPeriodOption,
    ClassAttendanceWeekDay,
    ClassAttendanceWeekSlot,
    ClassScheduleSlotResponse,
    scheduleDayLabel,
} from "@/types/schedule-cycles"
import { useIsConsultingClass } from "@/store/class-store"
import type { RecordAttendanceModalData } from "./record-attendance-dialog"

interface AttendanceWeekViewProps {
    classId: string
    /** Periodos de la clase, en orden: de su posición sale el color de cada uno. */
    periods: AcademicPeriodOption[]
    onOpenRecordAttendance: (data: RecordAttendanceModalData) => void
    /** Abre el horario del periodo indicado (el de la semana que se está viendo). */
    onOpenSchedule: (periodId?: string) => void
    onOpenDaysOff: (periodId?: string) => void
    onOpenList: () => void
}

const WEEKDAY_SHORT = ["", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"]

const hhmm = (time: string) => time.substring(0, 5)
const slotKey = (s: Pick<ClassAttendanceWeekSlot, "startTime" | "endTime">) => `${hhmm(s.startTime)}-${hhmm(s.endTime)}`
const dayNumberOf = (date: string) => Number(date.split("-")[2])

export default function AttendanceWeekView({
    classId,
    periods,
    onOpenRecordAttendance,
    onOpenSchedule,
    onOpenDaysOff,
    onOpenList,
}: AttendanceWeekViewProps) {
    const today = useToday()
    const [anchorDate, setAnchorDate] = useState<string | null>(null)
    const [loadingSlot, setLoadingSlot] = useState<string | null>(null)

    const date = anchorDate ?? today
    const { data: week, isLoading, isError, isFetching } = useClassAttendanceWeek(classId, date)
    const loadSession = useLoadAttendanceSession(classId)

    const isConsulting = useIsConsultingClass()

    // Días visibles: lunes a viernes siempre; sábado y domingo solo si esa semana hay clase
    const days = useMemo(() => (week?.days ?? []).filter((d) => d.dayOfWeek <= 5 || d.slots.length > 0), [week])

    // Filas: solo las franjas horarias en las que hay clase algún día de la semana
    const rows = useMemo(() => {
        const map = new Map<string, { key: string; startTime: string; endTime: string }>()
        for (const day of week?.days ?? []) {
            for (const slot of day.slots) {
                const key = slotKey(slot)
                if (!map.has(key)) map.set(key, { key, startTime: hhmm(slot.startTime), endTime: hhmm(slot.endTime) })
            }
        }
        return [...map.values()].sort((a, b) => a.startTime.localeCompare(b.startTime))
    }, [week])

    const periodsById = useMemo(() => new Map((week?.periods ?? []).map((p) => [p.id, p])), [week])

    const colorOf = (periodId: string | null): PeriodColor => {
        if (!periodId) return NO_PERIOD_COLOR
        const index = periods.findIndex((p) => p.id === periodId)
        if (index >= 0) return periodColor(index)
        return periodColor((week?.periods ?? []).findIndex((p) => p.id === periodId))
    }

    // Los ajustes se abren sobre el periodo de la semana que se está viendo (el de hoy si es la semana actual)
    const focusPeriodId = (
        anchorDate ? week?.periods[0] : (week?.periods.find((p) => p.startDate <= today && today <= p.endDate) ?? week?.periods[0])
    )?.id
    const rotating = (week?.periods ?? []).some((p) => p.scheduleMode === "Rotating")
    const isCurrentWeek = week?.days.some((d) => d.date === today) ?? false
    const hasSeveralPeriods = (week?.periods.length ?? 0) > 1

    const handleSlotClick = async (day: ClassAttendanceWeekDay, slot: ClassAttendanceWeekSlot) => {
        let existingSession = null
        if (slot.attendance) {
            setLoadingSlot(`${day.date}|${slot.scheduleSlotId}`)
            try {
                existingSession = await loadSession(day.date, slot.scheduleSlotId)
            } catch {
                sileo.error({ title: "No se pudo cargar la asistencia", description: "Inténtalo de nuevo en un momento." })
                return
            } finally {
                setLoadingSlot(null)
            }
        }

        const period = day.periodId ? periodsById.get(day.periodId) : undefined
        const modalSlot: ClassScheduleSlotResponse = {
            id: slot.scheduleSlotId,
            dayNumber: day.cycleDayNumber ?? day.dayOfWeek,
            startTime: slot.startTime,
            endTime: slot.endTime,
            room: slot.room,
            createdAtUtc: "",
            lastModifiedAtUtc: null,
        }
        onOpenRecordAttendance({
            date: day.date,
            dayOfWeek: day.dayOfWeek,
            cycleDayNumber: day.cycleDayNumber,
            scheduleMode: period?.scheduleMode,
            academicPeriodPublicId: day.periodId,
            academicPeriodName: period?.name,
            slot: modalSlot,
            existingSession,
        })
    }

    const rowCount = Math.max(rows.length, 1)
    const gridStyle = {
        gridTemplateColumns: `5.5rem repeat(${days.length}, minmax(0, 1fr))`,
        gridTemplateRows: `auto repeat(${rowCount}, minmax(5.5rem, auto))`,
    }

    return (
        <div className="flex flex-col gap-4">
            {/* Cabecera: periodos de la semana y controles */}
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                        {week && week.periods.length > 0 ? (
                            week.periods.map((p) => {
                                const color = colorOf(p.id)
                                return (
                                    <div
                                        key={p.id}
                                        className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 ${color.border} ${color.tint}`}
                                    >
                                        <span className={`size-2.5 rounded-full ${color.solid}`} />
                                        <span className="text-sm font-medium text-foreground">{p.name}</span>
                                        <span className="text-xs text-muted-foreground">
                                            {formatDateRange(p.startDate, p.endDate)}
                                        </span>
                                        <Badge variant="secondary">{p.scheduleMode === "Weekly" ? "Semanal" : "Por días"}</Badge>
                                    </div>
                                )
                            })
                        ) : (
                            <h2 className="text-lg tracking-tight text-foreground">Asistencia</h2>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button variant="outline" className="h-10 gap-2 px-4 text-sm" onClick={onOpenList}>
                        <ListChecks className="size-4" />
                        Lista de asistencia
                    </Button>
                    {!isConsulting && <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="size-10" aria-label="Ajustes del horario">
                                <Settings2 className="size-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => onOpenSchedule(focusPeriodId)}>
                                <Clock className="size-4" />
                                Editar horario
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => onOpenDaysOff(focusPeriodId)}>
                                <CalendarOff className="size-4" />
                                Días sin clase de esta clase
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>}
                </div>
            </div>

            {/* Cuadrícula semanal */}
            {isLoading ? (
                <Skeleton className="h-64 rounded-lg" />
            ) : isError || !week ? (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    No se pudo cargar la semana. Inténtalo de nuevo en un momento.
                </p>
            ) : (
                <div className="overflow-hidden rounded-lg border border-border">
                    {/* Barra de la semana: navegación propia del calendario */}
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-card px-4 py-3">
                        <div className="flex items-center gap-2">
                            <CalendarRange className="size-4 text-muted-foreground" />
                            <h3 className="text-base font-medium text-foreground">
                                {formatDateRange(week.weekStart, week.weekEnd)}
                            </h3>
                            {isCurrentWeek && <Badge variant="info">Esta semana</Badge>}
                        </div>
                        <div className="flex items-center gap-2">
                            {!isCurrentWeek && (
                                <Button variant="outline" className="h-10 px-4 text-sm" onClick={() => setAnchorDate(null)}>
                                    Hoy
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-10"
                                aria-label="Semana anterior"
                                disabled={!week.previousWeekStart || isFetching}
                                onClick={() => week.previousWeekStart && setAnchorDate(week.previousWeekStart)}
                            >
                                <ChevronLeft className="size-4" />
                            </Button>
                            <Button
                                variant="outline"
                                size="icon"
                                className="size-10"
                                aria-label="Semana siguiente"
                                disabled={!week.nextWeekStart || isFetching}
                                onClick={() => week.nextWeekStart && setAnchorDate(week.nextWeekStart)}
                            >
                                <ChevronRight className="size-4" />
                            </Button>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                    <div className="grid min-w-[44rem]" style={gridStyle}>
                        {/* Esquina y encabezados de día */}
                        <div className="border-b border-border bg-muted/30" style={{ gridRow: 1, gridColumn: 1 }} />
                        {days.map((day, i) => {
                            const isToday = day.date === today
                            const color = colorOf(day.periodId)
                            const startsPeriod = hasSeveralPeriods && (i === 0 || days[i - 1]?.periodId !== day.periodId)
                            const periodName = day.periodId ? periodsById.get(day.periodId)?.name : undefined
                            return (
                                <div
                                    key={day.date}
                                    style={{ gridRow: 1, gridColumn: i + 2 }}
                                    className={`flex min-h-20 flex-col items-center justify-start gap-0.5 border-b border-l border-border text-center ${
                                        startsPeriod && i > 0 ? "border-l-2 border-l-foreground/30" : ""
                                    } ${isToday ? color.tintStrong : "bg-muted/20"}`}
                                >
                                    <span className={`h-1.5 w-full ${color.solid}`} />
                                    <span className="mt-1 text-xs text-muted-foreground">{WEEKDAY_SHORT[day.dayOfWeek]}</span>
                                    <span className={`text-lg font-medium leading-none ${isToday ? "text-foreground" : "text-foreground"}`}>
                                        {dayNumberOf(day.date)}
                                    </span>
                                    {rotating && day.cycleDayNumber != null ? (
                                        <span className="text-xs text-muted-foreground">
                                            {scheduleDayLabel("Rotating", day.cycleDayNumber)}
                                        </span>
                                    ) : (
                                        startsPeriod &&
                                        periodName && <span className={`text-xs font-medium ${color.text}`}>{periodName}</span>
                                    )}
                                </div>
                            )
                        })}

                        {/* Horas de las filas */}
                        {rows.map((row, r) => (
                            <div
                                key={row.key}
                                style={{ gridRow: r + 2, gridColumn: 1 }}
                                className="flex flex-col items-end justify-center gap-0.5 border-t border-border bg-muted/30 px-3 py-3 text-xs text-muted-foreground"
                            >
                                <span className="text-sm font-medium text-foreground">{row.startTime}</span>
                                <span>{row.endTime}</span>
                            </div>
                        ))}

                        {rows.length === 0 && (
                            <div
                                className="flex items-center justify-center border-t border-border p-8 text-sm text-muted-foreground"
                                style={{ gridRow: 2, gridColumn: "1 / -1" }}
                            >
                                Esta semana no hay clases.
                            </div>
                        )}

                        {/* Columnas de los días */}
                        {days.map((day, i) => {
                            const col = i + 2
                            const color = colorOf(day.periodId)
                            const isToday = day.date === today
                            const closed = (day.isNonSchoolDay || day.isException) && day.slots.length === 0

                            if (closed && rows.length > 0) {
                                const label = day.isNonSchoolDay ? "Festivo" : "Sin clase"
                                const reason = day.isNonSchoolDay ? day.nonSchoolReason : day.exceptionReason
                                return (
                                    <div
                                        key={day.date}
                                        style={{ gridRow: `2 / span ${rowCount}`, gridColumn: col }}
                                        className={`flex flex-col items-center justify-center gap-1 border-l border-t border-border bg-muted/60 px-2 text-center ${
                                            isToday ? "ring-1 ring-inset ring-foreground/30" : ""
                                        }`}
                                    >
                                        <span className="text-sm font-semibold text-foreground">{label}</span>
                                        {reason && (
                                            <span className="line-clamp-4 break-words text-xs text-muted-foreground" title={reason}>
                                                {reason}
                                            </span>
                                        )}
                                    </div>
                                )
                            }

                            return rows.map((row, r) => {
                                const slot = day.slots.find((s) => slotKey(s) === row.key)
                                const cellStyle = { gridRow: r + 2, gridColumn: col }
                                if (!slot) {
                                    return (
                                        <div
                                            key={`${day.date}-${row.key}`}
                                            style={cellStyle}
                                            className={`border-l border-t border-border ${isToday ? "bg-muted/30" : ""}`}
                                        />
                                    )
                                }

                                const attendance = slot.attendance
                                const loading = loadingSlot === `${day.date}|${slot.scheduleSlotId}`
                                const present = attendance?.statusCounts["PRESENT"]
                                const isPast = day.date < today

                                return (
                                    <div key={`${day.date}-${row.key}`} style={cellStyle} className="border-l border-t border-border p-1.5">
                                        <div
                                            className={`relative flex h-full flex-col justify-center gap-2 overflow-hidden rounded-lg border p-2 pl-3 ${color.border} ${color.tintStrong} ${
                                                isToday ? "ring-2 ring-inset ring-foreground/30" : ""
                                            }`}
                                        >
                                            <span className={`absolute inset-y-0 left-0 w-1 ${color.solid}`} />
                                            <p className="truncate text-sm font-medium text-foreground">{slot.room ?? "Clase"}</p>
                                            {attendance ? (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="w-full bg-card"
                                                    disabled={loading}
                                                    onClick={() => handleSlotClick(day, slot)}
                                                >
                                                    <Check className="size-3.5 text-success" />
                                                    {present != null ? `${present}/${attendance.totalStudents}` : attendance.totalStudents}
                                                </Button>
                                            ) : isConsulting ? (
                                                <p className="text-xs text-muted-foreground">{day.date <= today ? "Sin tomar" : "Próxima clase"}</p>
                                            ) : day.date <= today ? (
                                                <Button
                                                    variant={isToday ? "default" : "outline"}
                                                    size="sm"
                                                    className={`w-full ${isToday ? "" : "bg-card"}`}
                                                    onClick={() => handleSlotClick(day, slot)}
                                                >
                                                    <ClipboardList className="size-3.5" />
                                                    {isToday ? "Tomar asistencia" : isPast ? "Pasar lista" : ""}
                                                </Button>
                                            ) : (
                                                <p className="text-xs text-muted-foreground">Próxima clase</p>
                                            )}
                                        </div>
                                    </div>
                                )
                            })
                        })}
                    </div>
                    </div>
                </div>
            )}
        </div>
    )
}
