"use client"

import { useMemo, useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Badge } from "@workspace/ui/components/badge"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClassAttendanceOverview } from "@/hooks/classes/use-class-attendance-overview"
import { useToday } from "@/hooks/use-today"
import { periodColor } from "@/lib/period-colors"
import { STANDARD_ATTENDANCE_MARKS } from "@/lib/attendance-status-style"
import {
    ATTENDANCE_STATUSES,
    type AcademicPeriodOption,
    type ClassAttendanceRecordResponse,
    type ClassAttendanceSessionResponse,
} from "@/types/schedule-cycles"

interface AttendanceListModalProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    periods: AcademicPeriodOption[]
}

type Filter = "all" | "taken" | "upcoming"
type ColumnState = "taken" | "pending" | "today" | "upcoming" | "holiday"

interface SessionColumn {
    /** Fecha + franja: identifica la columna cuando un día tiene varias clases. */
    key: string
    date: string
    periodIndex: number
    periodName: string
    time: string
    state: ColumnState
    records: Map<string, ClassAttendanceRecordResponse>
    total: number
    present: number
    /** Motivo del día sin clase (solo en columnas de festivo). */
    reason?: string | null
}

const WEEKDAY = ["dom", "lun", "mar", "mié", "jue", "vie", "sáb"]

function parseDate(date: string): Date {
    const [y, m, d] = date.split("-").map(Number)
    return new Date(y!, (m ?? 1) - 1, d ?? 1)
}

const MONTH = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]

const STANDARD_MARKS = STANDARD_ATTENDANCE_MARKS

const STANDARD_LABELS = new Map(ATTENDANCE_STATUSES.map((s) => [s.code, s.label]))

interface StatusInfo {
    code: string
    name: string
    colorHex?: string
}

/** Nombre de un estado: en español para las convenciones habituales, el de la clase para los personalizados. */
const statusLabel = (s: StatusInfo) => STANDARD_LABELS.get(s.code.toUpperCase()) ?? s.name

/** Símbolo de un estado de asistencia: las convenciones habituales con su icono y color, los personalizados con su inicial. */
function StatusMark({ status }: { status: StatusInfo }) {
    const standard = STANDARD_MARKS[status.code.toUpperCase()]
    const Icon = standard?.icon
    return (
        <span
            title={statusLabel(status)}
            style={standard ? undefined : { color: status.colorHex, borderColor: status.colorHex }}
            className={`inline-flex size-6 items-center justify-center rounded-full border text-xs font-medium ${
                standard?.className ?? "bg-card"
            }`}
        >
            {Icon ? <Icon className="size-3.5" /> : status.name.charAt(0).toUpperCase()}
        </span>
    )
}

export default function AttendanceListModal({ open, onOpenChange, classId, periods }: AttendanceListModalProps) {
    const today = useToday()
    const [filter, setFilter] = useState<Filter>("all")

    const periodIds = useMemo(() => periods.map((p) => p.id), [periods])
    const { calendars, sessions, isLoading: isLoadingCalendars } = useClassAttendanceOverview(classId, periodIds, open)
    const { data: studentsData, isLoading: isLoadingStudents } = useEstudiantes(classId)
    const students = studentsData?.items ?? []

    // Una columna por cada día de clase de todos los periodos
    const columns = useMemo<SessionColumn[]>(() => {
        const list: SessionColumn[] = []
        for (const calendar of calendars) {
            const periodIndex = Math.max(
                0,
                periods.findIndex((p) => p.id === calendar.academicPeriodPublicId)
            )
            // Días de la semana en los que la clase tiene franjas: ahí un festivo es una clase que no se dio
            const classWeekdays = new Set(calendar.days.filter((d) => d.scheduleSlots.length > 0).map((d) => d.dayOfWeek))
            for (const day of calendar.days) {
                if (day.isNonSchoolDay && day.scheduleSlots.length === 0) {
                    if (day.dayOfWeek <= 5 && (calendar.scheduleMode === "Rotating" || classWeekdays.has(day.dayOfWeek))) {
                        list.push({
                            key: day.date,
                            date: day.date,
                            periodIndex,
                            periodName: calendar.academicPeriodName,
                            time: "",
                            state: "holiday",
                            records: new Map(),
                            total: 0,
                            present: 0,
                            reason: day.nonSchoolReason,
                        })
                    }
                    continue
                }
                if (day.scheduleSlots.length === 0) continue
                // Una columna por franja: cada una tiene su propia sesión de asistencia
                const daySessions = sessions.filter((s) => s.date === day.date)
                const unmatched = new Set(daySessions)
                const slots = [...day.scheduleSlots].sort((a, b) => a.startTime.localeCompare(b.startTime))
                const matches = new Map<string, ClassAttendanceSessionResponse>()
                for (const slot of slots) {
                    const found = daySessions.find((s) => s.scheduleSlotPublicId === slot.id)
                    if (found) {
                        matches.set(slot.id, found)
                        unmatched.delete(found)
                    }
                }
                // Sesiones tomadas sin franja: se asocian por la hora de inicio, o a la única franja del día
                for (const slot of slots) {
                    if (matches.has(slot.id)) continue
                    const found =
                        [...unmatched].find((s) => !s.scheduleSlotPublicId && s.startTime?.substring(0, 5) === slot.startTime.substring(0, 5)) ??
                        (slots.length === 1 ? [...unmatched].find((s) => !s.scheduleSlotPublicId) : undefined)
                    if (found) {
                        matches.set(slot.id, found)
                        unmatched.delete(found)
                    }
                }
                for (const slot of slots) {
                    const session = matches.get(slot.id) ?? null
                    list.push({
                        key: `${day.date}-${slot.id}`,
                        date: day.date,
                        periodIndex,
                        periodName: calendar.academicPeriodName,
                        time: `${slot.startTime.substring(0, 5)} – ${slot.endTime.substring(0, 5)}`,
                        state: session ? "taken" : day.date < today ? "pending" : day.date === today ? "today" : "upcoming",
                        records: new Map((session?.records ?? []).map((r) => [r.studentId, r])),
                        total: session?.totalStudents ?? 0,
                        present: session?.statusCounts["PRESENT"] ?? 0,
                    })
                }
            }
        }
        return list.sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
    }, [calendars, sessions, periods, today])

    const visible = useMemo(
        () =>
            columns.filter((c) =>
                filter === "all"
                    ? true
                    : filter === "taken"
                      ? c.state === "taken"
                      : c.state === "upcoming" || c.state === "today" || (c.state === "holiday" && c.date >= today)
            ),
        [columns, filter, today]
    )

    const takenCount = columns.filter((c) => c.state === "taken").length
    const upcomingCount = columns.filter((c) => c.state === "upcoming" || c.state === "today").length

    // Leyenda: las cuatro convenciones siempre, más los estados personalizados que aparezcan
    const legend = useMemo<StatusInfo[]>(() => {
        const list: StatusInfo[] = ATTENDANCE_STATUSES.map((s) => ({ code: s.code, name: s.label }))
        const known = new Set(list.map((s) => s.code))
        for (const column of columns) {
            for (const r of column.records.values()) {
                const code = r.statusCode.toUpperCase()
                if (!known.has(code)) {
                    known.add(code)
                    list.push({ code, name: r.statusName, colorHex: r.statusColorHex })
                }
            }
        }
        return list
    }, [columns])

    const isLoading = isLoadingCalendars || isLoadingStudents

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[90vh] w-full flex-col gap-4 overflow-hidden sm:max-w-[min(96vw,84rem)]">
                <DialogHeader>
                    <DialogTitle>Lista de asistencia</DialogTitle>
                    <DialogDescription>
                        Todas las clases del año: las que ya se tomaron con la asistencia de cada estudiante y los próximos días de clase.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <SegmentedControl<Filter>
                        value={filter}
                        onValueChange={setFilter}
                        ariaLabel="Filtrar clases"
                        options={[
                            { value: "all", label: "Todas", count: columns.filter((c) => c.state !== "holiday").length },
                            { value: "taken", label: "Tomadas", count: takenCount },
                            { value: "upcoming", label: "Próximas", count: upcomingCount },
                        ]}
                    />
                    <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        {legend.map((s) => (
                            <span key={s.code} className="inline-flex items-center gap-1.5">
                                <StatusMark status={s} />
                                {statusLabel(s)}
                            </span>
                        ))}
                    </div>
                </div>

                <div className="min-h-0 overflow-auto rounded-lg border border-border">
                    {isLoading ? (
                        <Skeleton className="h-full min-h-64 w-full" />
                    ) : visible.length === 0 ? (
                        <p className="p-8 text-center text-sm text-muted-foreground">
                            {filter === "taken" ? "Todavía no se ha tomado asistencia." : "No hay clases para mostrar."}
                        </p>
                    ) : (
                        <table className="w-max min-w-full border-separate border-spacing-0 text-sm">
                            <thead>
                                <tr>
                                    <th className="sticky left-0 top-0 z-30 min-w-56 border-b border-r border-border bg-card px-3 py-2 text-left text-xs font-medium text-muted-foreground">
                                        Estudiante
                                    </th>
                                    {visible.map((c) => {
                                        const color = periodColor(c.periodIndex)
                                        const d = parseDate(c.date)
                                        if (c.state === "holiday") {
                                            return (
                                                <th
                                                    key={c.key}
                                                    className="sticky top-0 z-20 w-12 min-w-12 border-b border-l border-border bg-muted/60 px-1 py-2 text-center font-normal"
                                                >
                                                    <div className={`mx-auto mb-1.5 h-1 w-full rounded-full ${color.solid}`} title={c.periodName} />
                                                    <div className="text-xs text-muted-foreground">{WEEKDAY[d.getDay()]}</div>
                                                    <div className="text-sm font-medium text-foreground">{d.getDate()}</div>
                                                    <div className="text-xs text-muted-foreground">{MONTH[d.getMonth()]}</div>
                                                </th>
                                            )
                                        }
                                        return (
                                            <th
                                                key={c.key}
                                                className={`sticky top-0 z-20 min-w-20 border-b border-l border-border bg-card px-2 py-2 text-center font-normal ${
                                                    c.state === "upcoming" ? "opacity-70" : ""
                                                }`}
                                            >
                                                <div className={`mx-auto mb-1.5 h-1 w-full rounded-full ${color.solid}`} title={c.periodName} />
                                                <div className="text-xs text-muted-foreground">{WEEKDAY[d.getDay()]}</div>
                                                <div className="text-sm font-medium text-foreground">
                                                    {d.getDate()} {MONTH[d.getMonth()]}
                                                </div>
                                                {c.state === "today" && <Badge variant="info">Hoy</Badge>}
                                                {c.state === "pending" && <Badge variant="warning">Pendiente</Badge>}
                                                {c.state === "upcoming" && <Badge variant="outline">Próxima</Badge>}
                                            </th>
                                        )
                                    })}
                                    <th className="sticky right-0 top-0 z-30 min-w-20 border-b border-l border-border bg-card px-3 py-2 text-center text-xs font-medium text-muted-foreground">
                                        Asistió
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {students.length === 0 && (
                                    <tr>
                                        <td
                                            colSpan={visible.length + 2}
                                            className="px-3 py-6 text-center text-sm text-muted-foreground"
                                        >
                                            Aún no hay estudiantes en esta clase.
                                        </td>
                                    </tr>
                                )}
                                {students.map((student, rowIndex) => {
                                    const name = student.fullName || `${student.nombre} ${student.apellido}`.trim()
                                    let taken = 0
                                    let attended = 0
                                    for (const c of columns) {
                                        const rec = c.records.get(student.id)
                                        if (c.state === "taken" && rec) {
                                            taken++
                                            // Quien llega tarde igual asistió a la clase
                                            if (["PRESENT", "LATE"].includes(rec.statusCode.toUpperCase())) attended++
                                        }
                                    }
                                    return (
                                        <tr key={student.id}>
                                            <td className="sticky left-0 z-10 border-b border-r border-border bg-card px-3 py-2">
                                                <div className="truncate text-sm text-foreground">{name}</div>
                                            </td>
                                            {visible.map((c) => {
                                                if (c.state === "holiday") {
                                                    // Una sola celda vertical que ocupa todas las filas
                                                    return rowIndex === 0 ? (
                                                        <td
                                                            key={c.key}
                                                            rowSpan={students.length}
                                                            className="border-b border-l border-border bg-muted/60 px-1 py-2 text-center align-middle"
                                                        >
                                                            <div className="mx-auto flex h-full items-center justify-center gap-2">
                                                                <span className="rotate-180 text-xs font-semibold uppercase tracking-widest text-foreground [writing-mode:vertical-rl]">
                                                                    Festivo
                                                                </span>
                                                                {c.reason && (
                                                                    <span
                                                                        className="line-clamp-6 rotate-180 text-xs text-muted-foreground [writing-mode:vertical-rl]"
                                                                        title={c.reason}
                                                                    >
                                                                        {c.reason}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </td>
                                                    ) : null
                                                }
                                                const rec = c.records.get(student.id)
                                                return (
                                                    <td
                                                        key={c.key}
                                                        className={`border-b border-l border-border px-2 py-2 text-center ${
                                                            c.state === "upcoming" ? "bg-muted/30" : c.state === "pending" ? "bg-warning-subtle" : ""
                                                        }`}
                                                    >
                                                        {rec ? (
                                                            <StatusMark status={{ code: rec.statusCode, name: rec.statusName, colorHex: rec.statusColorHex }} />
                                                        ) : (
                                                            <span className="text-xs text-muted-foreground">–</span>
                                                        )}
                                                    </td>
                                                )
                                            })}
                                            <td className="sticky right-0 z-10 border-b border-l border-border bg-card px-3 py-2 text-center text-xs text-foreground">
                                                {taken > 0 ? `${Math.round((attended / taken) * 100)}%` : "–"}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td className="sticky bottom-0 left-0 z-30 border-r border-t border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground">
                                        Presentes
                                    </td>
                                    {visible.map((c) => (
                                        <td
                                            key={c.key}
                                            className="sticky bottom-0 z-20 border-l border-t border-border bg-card px-2 py-2 text-center text-xs text-foreground"
                                        >
                                            {c.state === "taken" ? `${c.present}/${c.total}` : "–"}
                                        </td>
                                    ))}
                                    <td className="sticky bottom-0 right-0 z-30 border-l border-t border-border bg-card" />
                                </tr>
                            </tfoot>
                        </table>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
