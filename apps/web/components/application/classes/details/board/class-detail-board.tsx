"use client"

import React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ChevronRight, Plus } from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { studentColor } from "@/lib/student-color"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Clase } from "@/types/classes"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useClassSetupProgress } from "@/hooks/classes/use-class-setup-progress"
import { useClassPeriodCycleConfig } from "@/hooks/classes/use-class-cycle"
import { useClassSchedule } from "@/hooks/classes/use-class-schedule"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useTareas } from "@/hooks/homeworks/use-homeworks"
import { formatPeriodDate, getPeriodStatus, suggestPeriod, todayLocal } from "@/lib/current-period"
import { formatGrade } from "@/lib/class-setup-progress"
import { dayLabel, dueLabel, findNextClass, timeLabel } from "@/lib/next-class"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { ClassSetupProgress } from "./class-setup-progress"

interface ClassDetailBoardProps {
    clase: Clase
}

/* ───────────────────────── Piezas ───────────────────────── */

function BoardCard({
    title,
    image,
    href,
    soon,
    className,
    children,
}: {
    title: string
    image: string
    href?: string
    soon?: boolean
    className?: string
    children: React.ReactNode
}) {
    return (
        <section className={cn("flex flex-col rounded-lg border border-border bg-card", className)}>
            <header className="flex items-center gap-3 px-4 pt-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/iconos-lenio/${image}.png`} alt="" className="size-10 shrink-0 object-contain" />
                <h3 className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{title}</h3>
                {soon && <Badge variant="secondary">Próximamente</Badge>}
                {!soon && href && (
                    <Link
                        href={href}
                        className="inline-flex items-center gap-0.5 rounded-md text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        Ver todo
                        <ChevronRight className="size-4" />
                    </Link>
                )}
            </header>
            <div className="flex flex-1 flex-col px-4 pt-3 pb-4">{children}</div>
        </section>
    )
}

function DataRow({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex items-baseline justify-between gap-3 py-2 text-sm">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd
                className="min-w-0 truncate text-right text-foreground"
                title={typeof value === "string" || typeof value === "number" ? String(value) : undefined}
            >
                {value}
            </dd>
        </div>
    )
}

function Empty({ text, action }: { text: string; action?: React.ReactNode }) {
    return (
        <div className="m-auto space-y-3 py-2 text-center">
            <p className="max-w-56 text-sm text-muted-foreground">{text}</p>
            {action}
        </div>
    )
}

const DAY_LABEL: Record<string, string> = {
    lunes: "Lunes",
    martes: "Martes",
    miercoles: "Miércoles",
    miércoles: "Miércoles",
    jueves: "Jueves",
    viernes: "Viernes",
    sabado: "Sábado",
    sábado: "Sábado",
    domingo: "Domingo",
}

function scheduleSummary(clase: Clase) {
    const days = [
        ...new Set(
            (clase.horario ?? []).filter((h) => h.horaInicio && h.horaFin).map((h) => DAY_LABEL[String(h.dia).toLowerCase()] ?? String(h.dia))
        ),
    ]
    if (days.length === 0) return null
    return days.length === 1 ? days[0] : `${days.slice(0, -1).join(", ")} y ${days[days.length - 1]}`
}

/* ───────────────────────── Tablero ───────────────────────── */

export default function ClassDetailBoard({ clase }: ClassDetailBoardProps) {
    const params = useParams<{ nanoId: string; claseId: string }>()
    const workspaceId = params?.nanoId ?? clase.workspaceId
    const claseId = params?.claseId ?? clase.nanoId ?? clase.id
    const classId = clase.id || claseId
    const basePath = `/w/${workspaceId}/classes/${claseId}`

    const { steps, isLoading: loadingProgress } = useClassSetupProgress(clase)
    // La clase guarda solo la asignatura; el nombre completo del área sale del catálogo del colegio
    const { data: curriculum } = useCurriculum()
    const areaName =
        (curriculum?.areas ?? []).find(
            (a) =>
                (clase.curriculumAreaPublicId && a.id === clase.curriculumAreaPublicId) ||
                (clase.subjectPublicId && (a.subjects ?? []).some((sb) => sb.id === clase.subjectPublicId))
        )?.name ?? clase.area
    // Mientras falte algo por configurar, el tablero muestra solo el progreso; al terminar, la tarjeta de progreso desaparece
    const setupComplete = steps.every((s) => s.done)
    const { data: estudiantesData, isLoading: loadingStudents } = useEstudiantes(classId)
    const { data: gradingSetup } = useClassGradingSetup(classId)
    const { data: tareasData } = useTareas(classId)

    const students = estudiantesData?.items ?? []
    const totalStudents = estudiantesData?.items ? students.length : (clase.estudiantesCount ?? 0)

    // Periodo vigente y horario semanal para la próxima clase
    const today = todayLocal()
    const periods = gradingSetup?.academicPeriods ?? []
    const status = getPeriodStatus(periods, today)
    const periodForSchedule = suggestPeriod(periods, today)
    const { data: cycle } = useClassPeriodCycleConfig(classId, periodForSchedule?.id)
    const { data: slots } = useClassSchedule(classId, periodForSchedule?.id)
    const rotating = cycle?.scheduleMode === "Rotating"
    const next = !rotating && slots ? findNextClass(slots, new Date()) : null
    const currentPeriodLabel =
        periods.length === 0
            ? null
            : status.kind === "current"
              ? status.period.name
              : status.kind === "after"
                ? "Año terminado"
                : status.kind === "unknown"
                  ? null
                  : "Entre periodos"
    const periodIndex = status.kind === "current" ? periods.findIndex((p) => p.id === status.period.id) + 1 : 0

    const now = new Date()
    const upcoming = (tareasData ?? [])
        .filter(
            (t) =>
                t.estado === "published" &&
                t.fechaLimite &&
                new Date(t.fechaLimite).getTime() >= new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
        )
        .sort((a, b) => new Date(a.fechaLimite as string).getTime() - new Date(b.fechaLimite as string).getTime())
        .slice(0, 3)

    const created = clase.createdAtUtc
        ? new Date(clase.createdAtUtc).toLocaleDateString("es-CO", { day: "numeric", month: "long", year: "numeric" })
        : null
    // El horario vive por periodo: se arma con las franjas del periodo vigente y, si no hay, con el de la clase
    const WEEK = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"]
    const slotDays = [...new Set((slots ?? []).map((sl) => sl.dayNumber))]
        .sort((a, b) => a - b)
        .map((n) => WEEK[n - 1])
        .filter(Boolean) as string[]
    const joinDays = (d: string[]) => (d.length <= 1 ? (d[0] ?? null) : `${d.slice(0, -1).join(", ")} y ${d[d.length - 1]}`)
    const schedule = rotating && (slots?.length ?? 0) > 0 ? "Rotativo" : (joinDays(slotDays) ?? scheduleSummary(clase))

    return (
        <div className="space-y-4">
            {loadingProgress ? (
                <LenioLoader area="classBoard" />
            ) : (
                !setupComplete && <ClassSetupProgress steps={steps} basePath={basePath} />
            )}

            {!loadingProgress && setupComplete && (
                <div className="grid gap-4 lg:grid-cols-3">
                    <BoardCard
                        title="Datos de la clase"
                        image="configsclase/configsclase"
                        href={`${basePath}/settings?seccion=general`}
                        className="lg:col-span-2"
                    >
                        <dl className="grid gap-x-8 sm:grid-cols-2">
                            <div className="divide-y divide-border">
                                {areaName && <DataRow label="Área" value={areaName} />}
                                {clase.subject && <DataRow label="Asignatura" value={clase.subject} />}
                                {clase.grado && <DataRow label="Grado" value={clase.grado} />}
                                {currentPeriodLabel && <DataRow label="Periodo actual" value={currentPeriodLabel} />}
                            </div>
                            <div className="divide-y divide-border border-t border-border sm:border-t-0">
                                {clase.año && <DataRow label="Año escolar" value={clase.año} />}
                                {clase.lugar && <DataRow label="Aula" value={clase.lugar} />}
                                <DataRow label="Horario" value={schedule ?? <span className="text-muted-foreground">Sin definir</span>} />
                                {created && <DataRow label="Creada el" value={created} />}
                            </div>
                        </dl>
                        {clase.descripcion && (
                            <p className="mt-3 line-clamp-2 border-t border-border pt-3 text-sm text-muted-foreground">{clase.descripcion}</p>
                        )}
                    </BoardCard>

                    <BoardCard title="Próxima clase" image="calendario" href={`${basePath}/attendance`}>
                        {next ? (
                            <>
                                <p className="font-heading text-2xl font-semibold text-foreground">{dayLabel(next)}</p>
                                <p className="text-sm text-muted-foreground">
                                    {next.date.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" })}
                                </p>
                                <p className="mt-3 text-sm text-foreground">
                                    {timeLabel(next.slot.startTime)} a {timeLabel(next.slot.endTime)}
                                </p>
                                {(next.slot.room || clase.lugar) && <p className="text-sm text-muted-foreground">{next.slot.room || clase.lugar}</p>}
                            </>
                        ) : rotating ? (
                            <Empty text="Tu horario es rotativo. Míralo día a día en Asistencia." />
                        ) : (
                            <Empty text="Agrega el horario y aquí verás cuándo es tu siguiente clase." />
                        )}
                    </BoardCard>

                    <BoardCard title="Estudiantes" image="configsclase/estudiantes" href={`${basePath}/students`}>
                        {loadingStudents ? (
                            <p className="m-auto text-sm text-muted-foreground">Cargando estudiantes…</p>
                        ) : students.length === 0 ? (
                            <Empty
                                text="Aún no tienes estudiantes en esta clase."
                                action={
                                    <Button asChild variant="outline" className="h-10 gap-2 text-sm">
                                        <Link href={`${basePath}/students`}>
                                            <Plus className="size-4" />
                                            Agregar estudiantes
                                        </Link>
                                    </Button>
                                }
                            />
                        ) : (
                            <>
                                <p className="text-sm text-foreground">
                                    <span className="font-heading text-2xl font-semibold">{totalStudents}</span>{" "}
                                    {totalStudents === 1 ? "matriculado" : "matriculados"}
                                </p>
                                <ul className="mt-3 space-y-2">
                                    {students.slice(0, 3).map((est, i) => (
                                        <li key={est.id || i} className="flex items-center gap-3 text-sm">
                                            <Avatar className="size-8">
                                                <AvatarFallback className="text-sm" style={studentColor(est.nombre, est.apellido)}>
                                                    {est.nombre?.charAt(0) || "E"}
                                                </AvatarFallback>
                                            </Avatar>
                                            <span className="min-w-0 truncate text-foreground">
                                                {est.nombre} {est.apellido}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                    </BoardCard>

                    <BoardCard title="Tareas por vencer" image="tarea" href={`${basePath}/homeworks`}>
                        {upcoming.length === 0 ? (
                            <Empty text="No tienes entregas próximas." />
                        ) : (
                            <ul className="divide-y divide-border">
                                {upcoming.map((t) => (
                                    <li key={t.id} className="flex items-center justify-between gap-3 py-2 text-sm">
                                        <span className="min-w-0 truncate text-foreground">{t.titulo}</span>
                                        <span className="shrink-0 text-muted-foreground">{dueLabel(t.fechaLimite as string, now)}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </BoardCard>

                    <BoardCard title="Periodos y valoración" image="configsclase/escalaValoracion" href={`${basePath}/evaluations`}>
                        {periods.length === 0 ? (
                            <Empty text="Define los periodos y la escala para ver aquí tu avance." />
                        ) : (
                            <>
                                <p className="text-sm text-foreground">
                                    {status.kind === "current" ? (
                                        <>
                                            Periodo {periodIndex} de {periods.length}
                                            {status.period.endDate && (
                                                <span className="text-muted-foreground"> · hasta el {formatPeriodDate(status.period.endDate)}</span>
                                            )}
                                        </>
                                    ) : status.kind === "between" || status.kind === "before" ? (
                                        <>Empieza {status.next.name}</>
                                    ) : (
                                        <>Año escolar terminado</>
                                    )}
                                </p>
                                <div className="mt-2 flex gap-1" aria-hidden="true">
                                    {periods.map((p, i) => {
                                        const full = p.isClosed || (status.kind === "current" ? i + 1 < periodIndex : status.kind === "after")
                                        const current = status.kind === "current" && i + 1 === periodIndex
                                        return (
                                            <div key={p.id ?? i} className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                                                <div className={cn("h-full w-0 bg-primary", current && "w-1/2 bg-primary/60", full && "w-full")} />
                                            </div>
                                        )
                                    })}
                                </div>
                                {gradingSetup && (
                                    <dl className="mt-2 divide-y divide-border">
                                        <DataRow
                                            label="Escala"
                                            value={`${formatGrade(gradingSetup.minGrade, gradingSetup.decimalPlaces)} a ${formatGrade(gradingSetup.maxGrade, gradingSetup.decimalPlaces)}`}
                                        />
                                        <DataRow label="Aprueba con" value={formatGrade(gradingSetup.passingGrade, gradingSetup.decimalPlaces)} />
                                    </dl>
                                )}
                            </>
                        )}
                    </BoardCard>

                    <BoardCard title="Archivos recientes" image="subirArchivo" soon className="lg:col-span-2">
                        <Empty text="Los materiales que subas se mostrarán aquí." />
                    </BoardCard>
                    <BoardCard title="Asistencia" image="planeador" soon>
                        <Empty text="Cómo viene la asistencia del grupo." />
                    </BoardCard>
                </div>
            )}
        </div>
    )
}
