"use client"

import React from "react"
import { CalendarCheck, Loader2, Users } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { TodayAttendance } from "@/hooks/classes/use-today-attendance"

export type AttendanceScope = "attendance" | "all"

interface AttendanceScopeChoiceProps {
    attendance: TodayAttendance
    totalStudents: number
    /** Cuántos de los estudiantes de la lista están presentes hoy */
    presentCount: number
    onChoose: (scope: AttendanceScope) => void
    title: string
}

/** Primer paso de cada dinámica: con o sin la asistencia del día. */
export function AttendanceScopeChoice({
    attendance,
    totalStudents,
    presentCount,
    onChoose,
    title,
}: AttendanceScopeChoiceProps) {
    const canUseAttendance = attendance.hasSession && presentCount > 0

    return (
        <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-8 p-6 text-center">
            <div className="space-y-2">
                <h3 className="text-2xl font-semibold">{title}</h3>
                <p className="text-sm text-muted-foreground">¿Quieres hacerlo con la asistencia de hoy?</p>
            </div>

            <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
                <button
                    type="button"
                    disabled={!canUseAttendance}
                    onClick={() => onChoose("attendance")}
                    className={cn(
                        "group flex flex-col items-center gap-3 rounded-lg border border-border bg-card p-6 text-center transition-all",
                        canUseAttendance
                            ? "cursor-pointer hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                            : "cursor-not-allowed opacity-60"
                    )}
                >
                    <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary transition-transform group-hover:scale-110">
                        {attendance.isLoading ? <Loader2 className="size-7 animate-spin" /> : <CalendarCheck className="size-7" />}
                    </span>
                    <span className="text-base font-medium">Sí, solo los presentes</span>
                    <span className="text-sm text-muted-foreground">
                        {attendance.isLoading
                            ? "Consultando la asistencia…"
                            : !attendance.hasSession
                                ? "Hoy aún no se ha tomado asistencia"
                                : presentCount === 0
                                    ? "Nadie figura como presente hoy"
                                    : `${presentCount} de ${totalStudents} estudiantes presentes`}
                    </span>
                </button>

                <button
                    type="button"
                    onClick={() => onChoose("all")}
                    className="group flex cursor-pointer flex-col items-center gap-3 rounded-lg border border-border bg-card p-6 text-center transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                >
                    <span className="flex size-14 items-center justify-center rounded-full bg-muted text-foreground transition-transform group-hover:scale-110">
                        <Users className="size-7" />
                    </span>
                    <span className="text-base font-medium">No, todo el curso</span>
                    <span className="text-sm text-muted-foreground">{totalStudents} estudiantes</span>
                </button>
            </div>
        </div>
    )
}
