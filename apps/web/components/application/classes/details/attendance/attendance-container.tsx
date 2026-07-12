"use client"

import { useSesiones } from "@/hooks/classes/use-clase-sesions"
import { Clase } from "@/types/classes"
import { Sesion } from "@/types/sesion"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { useState } from "react"
import { CalendarDays, CheckCircle2, Clock, AlertCircle, ChevronLeft, ChevronRight, ClipboardList } from "lucide-react"
import { formatDate } from "@/lib/dateFormat"

type AttendanceStatus = "complete" | "warning" | "missing" | "pending"

const statusConfig: Record<AttendanceStatus, {
    className: string
    icon: React.ElementType
    label?: string
}> = {
    complete: {
        className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400",
        icon: CheckCircle2,
    },
    warning: {
        className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400",
        icon: AlertCircle,
    },
    missing: {
        className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400",
        icon: AlertCircle,
    },
    pending: {
        className: "bg-muted text-muted-foreground border-border",
        icon: Clock,
    },
}

const getAsistenciaResumen = (sesion: Sesion) => {
    if (!sesion.tomada) return { status: "pending" as const, label: "Pendiente" }
    const total = sesion.asistencias.length
    const presentes = sesion.asistencias.filter((a) => a.estado === "presente").length
    if (total === 0) return { status: "missing" as const, label: "Sin registro" }
    const porcentaje = presentes / total
    const label = `${presentes}/${total} presentes`
    if (porcentaje >= 0.9) return { status: "complete" as const, label }
    if (porcentaje > 0) return { status: "warning" as const, label }
    return { status: "missing" as const, label }
}

const getRangoSemana = (weekOffset: number) => {
    const hoy = new Date()
    const diaSemana = hoy.getDay()
    const lunes = new Date(hoy)
    lunes.setDate(hoy.getDate() - ((diaSemana + 6) % 7) + weekOffset * 7)
    const viernes = new Date(lunes)
    viernes.setDate(lunes.getDate() + 4)
    const fmt = new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long" })
    return {
        rango: `${fmt.format(lunes)} al ${fmt.format(viernes)}`,
        semanaInicio: lunes.toISOString().split("T")[0],
    }
}

const AttendanceContainer = ({ clase }: { clase: Clase }) => {
    const { data, isLoading } = useSesiones(clase.id)
    const [weekOffset, setWeekOffset] = useState(0)

    const sesiones = data?.items ?? []
    const pendientes = sesiones.filter((s) => !s.tomada)
    const historial = sesiones.filter((s) => s.tomada)
    const { rango } = getRangoSemana(weekOffset)

    // Stats rápidas
    const totalSesiones = sesiones.length
    const tomadas = historial.length
    const promedioAsistencia = historial.length > 0
        ? Math.round(historial.reduce((acc, s) => {
            const presentes = s.asistencias.filter(a => a.estado === "presente").length
            const total = s.asistencias.length
            return acc + (total > 0 ? presentes / total : 0)
        }, 0) / historial.length * 100)
        : 0

    return (
        <div className="flex flex-col h-full overflow-y-auto px-6 py-4 gap-6">

            {/* Header */}
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-xl font-medium">Asistencia</h2>
                    <p className="text-sm text-muted-foreground">
                        Registra y consulta la asistencia de cada sesión
                    </p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
                <div className="border rounded-xl p-4 bg-background flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Sesiones totales</span>
                    <span className="text-2xl font-semibold">{totalSesiones}</span>
                </div>
                <div className="border rounded-xl p-4 bg-background flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Sesiones tomadas</span>
                    <span className="text-2xl font-semibold">{tomadas}</span>
                </div>
                <div className="border rounded-xl p-4 bg-background flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground">Promedio asistencia</span>
                    <span className={cn(
                        "text-2xl font-semibold",
                        promedioAsistencia >= 90 ? "text-emerald-600" :
                            promedioAsistencia >= 70 ? "text-amber-600" : "text-destructive"
                    )}>
                        {promedioAsistencia}%
                    </span>
                </div>
            </div>

            {/* Navegación de semana */}
            <div className="flex items-center justify-between border rounded-xl px-4 py-3 bg-background">
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setWeekOffset((w) => w - 1)}
                >
                    <ChevronLeft className="size-4" />
                    Anterior
                </Button>
                <div className="flex items-center gap-2 text-sm">
                    <CalendarDays className="size-4 text-muted-foreground" />
                    <span className="font-medium">{rango}</span>
                </div>
                <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    onClick={() => setWeekOffset((w) => w + 1)}
                >
                    Siguiente
                    <ChevronRight className="size-4" />
                </Button>
            </div>

            {/* Sesiones pendientes */}
            {isLoading ? (
                <div className="flex flex-col gap-2">
                    {[1, 2].map((i) => (
                        <Skeleton key={i} className="h-16 rounded-xl" />
                    ))}
                </div>
            ) : pendientes.length > 0 ? (
                <div className="flex flex-col gap-2">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                        Pendientes ({pendientes.length})
                    </p>
                    {pendientes.map((sesion) => (
                        <div
                            key={sesion.id}
                            className="flex items-center justify-between border rounded-xl px-4 py-3 bg-background hover:border-primary/30 transition-colors"
                        >
                            <div className="flex items-center gap-3">
                                <div className="size-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                    <ClipboardList className="size-4 text-primary" />
                                </div>
                                <div>
                                    <p className="text-sm font-medium">{formatDate(sesion.fecha)}</p>
                                    <p className="text-xs text-muted-foreground">
                                        {sesion.horaInicio} — {sesion.horaFin}
                                    </p>
                                </div>
                            </div>
                            <Button size="sm">Tomar asistencia</Button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="flex items-center gap-3 border rounded-xl px-4 py-3 bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20">
                    <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-400">
                        Todas las sesiones de esta semana están registradas.
                    </p>
                </div>
            )}

            {/* Historial */}
            <div className="flex flex-col gap-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                    Historial ({historial.length})
                </p>
                <div className="border rounded-xl overflow-hidden bg-background">
                    {isLoading ? (
                        <div className="divide-y">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="px-4 py-3.5 flex items-center justify-between">
                                    <Skeleton className="h-4 w-40" />
                                    <Skeleton className="h-6 w-28" />
                                </div>
                            ))}
                        </div>
                    ) : historial.length === 0 ? (
                        <div className="px-4 py-8 text-center">
                            <p className="text-sm text-muted-foreground">
                                Aún no hay sesiones registradas.
                            </p>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {historial.map((sesion) => {
                                const resumen = getAsistenciaResumen(sesion)
                                const config = statusConfig[resumen.status]
                                const Icon = config.icon

                                return (
                                    <div
                                        key={sesion.id}
                                        className="flex items-center justify-between px-4 py-3.5 hover:bg-muted/40 transition-colors"
                                    >
                                        <div>
                                            <p className="text-sm font-medium">{formatDate(sesion.fecha)}</p>
                                            <p className="text-xs text-muted-foreground">
                                                {sesion.horaInicio} — {sesion.horaFin}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant="outline"
                                                className={cn("gap-1.5 font-normal", config.className)}
                                            >
                                                <Icon className="size-3" />
                                                {resumen.label}
                                            </Badge>
                                            <Button variant="outline" size="sm">
                                                Ver
                                            </Button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default AttendanceContainer