"use client"

import { CalendarClock } from "lucide-react"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { TimetableGrid } from "@/components/application/academic/schedule/timetable-grid"
import { ListPageTemplate } from "@/components/application/layouts"
import { useAcademicYearNavigation } from "@/hooks/academic/use-academic-year-navigation"
import { useMyTimetable } from "@/hooks/academic/use-timetable"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useWorkspaceStore } from "@/store/workspace-store"

/** La semana del docente en su colegio, con sus cursos y salones. */
export function MySchedule() {
    const isSchool = useIsInstitutionalWorkspace()
    const isKnown = useWorkspaceStore((s) => s.active !== null)
    const { viewingYear, years, isLoading } = useAcademicYearNavigation()
    // Antes de iniciar el año, el docente ya puede ver el horario del que está en planeación.
    const year = viewingYear ?? [...years].filter((y) => y.status === "planning").sort((a, b) => b.yearNumber - a.yearNumber)[0]
    const { data, isError } = useMyTimetable(isSchool ? year?.id : undefined)

    const renderWeek = () => {
        if (isError) return <Notice>No pudimos cargar tu horario. Actualiza la página e inténtalo de nuevo.</Notice>
        if (isKnown && !isSchool) return <Notice>El horario semanal es para los espacios de un colegio.</Notice>
        if (isKnown && !isLoading && !year) return <Notice>El colegio todavía no tiene un año lectivo.</Notice>
        if (!data) return <Skeleton className="h-72 w-full rounded-lg" />
        if (data.lessons.length === 0) {
            return (
                <EmptyState
                    icon={<CalendarClock />}
                    title="Aún no tienes horas en el horario"
                    description="Cuando el colegio te asigne clases y guarde el horario, verás aquí tu semana."
                />
            )
        }
        return (
            <>
                <p className="text-sm text-muted-foreground">{data.lessons.length === 1 ? "1 hora" : `${data.lessons.length} horas`} de clase a la semana · Año lectivo {year?.name}</p>
                <TimetableGrid
                    shifts={data.shifts}
                    lessons={data.lessons.map((l) => ({ ...l, title: l.course, subtitle: l.room ? `${l.subject} · ${l.room}` : l.subject }))}
                />
            </>
        )
    }

    return (
        <ListPageTemplate title="Mi horario" description="Tus clases de la semana, con sus cursos y salones.">
            {renderWeek()}
        </ListPageTemplate>
    )
}

function Notice({ children }: { children: React.ReactNode }) {
    return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">{children}</p>
}
