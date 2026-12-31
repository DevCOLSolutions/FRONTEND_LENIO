"use client"

import { useMemo, useState } from "react"
import { CalendarClock, Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { MissingClassesNotice } from "@/components/application/academic/workload/missing-classes-notice"
import { useSchoolTeachers } from "@/hooks/academic/use-school-teachers"
import { useProposeTimetable, useSaveTimetable, useTimetable } from "@/hooks/academic/use-timetable"
import { useClases } from "@/hooks/classes/use-clases"
import { teacherLabel } from "@/lib/academic/school-teachers"
import { outsideShift, stillUnplaced, teachersWithClashes, unplacedMessages, type TimetableLesson, type TimetableProposal } from "@/lib/academic/timetable"
import { workloadClasses } from "@/lib/academic/workload"
import { getApiErrorMessage } from "@/lib/api/translator"
import { TimetableDraftBar } from "./timetable-draft-bar"
import { PendingNotice, UnplacedList } from "./timetable-notices"
import { TimetableView, type CourseShift } from "./timetable-view"

interface TimetableTabProps {
    yearId: string
    courses: CourseShift[]
    onOpen: (tab: "shifts" | "hours") => void
}

/** Lo que se ve y aún no se guarda: una propuesta, o el horario con cambios hechos a mano. */
interface TimetableDraft extends TimetableProposal {
    isAdjusted: boolean
}

/** Genera el horario de los cursos, lo muestra para revisarlo, deja mover clases a mano y lo guarda. */
export function TimetableTab({ yearId, courses, onOpen }: TimetableTabProps) {
    const { teachers, isLoading: isLoadingTeachers } = useSchoolTeachers()
    const { data, isLoading: isLoadingClasses, isError: classesFailed } = useClases({ academicYearPublicId: yearId, wholeSchool: true })
    const saved = useTimetable(yearId)
    const propose = useProposeTimetable(yearId)
    const save = useSaveTimetable(yearId)
    const [draft, setDraft] = useState<TimetableDraft | null>(null)
    const [isConfirming, setIsConfirming] = useState(false)
    // Se decide al abrir la confirmación: si no, el texto cambia mientras se cierra.
    const [replaces, setReplaces] = useState(false)

    const classes = useMemo(() => {
        const names = new Set(courses.map((c) => c.name))
        return workloadClasses(data?.items ?? [], teachers.map((t) => t.id)).filter((c) => names.has(c.course))
    }, [data, teachers, courses])
    const byId = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes])

    if (saved.isError || classesFailed) {
        return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">No pudimos cargar el horario. Actualiza la página e inténtalo de nuevo.</p>
    }
    if (!saved.data || isLoadingTeachers || isLoadingClasses) return <Skeleton className="h-72 w-full rounded-lg" />
    if (!courses.some((c) => c.shift)) {
        return <PendingNotice text="Para armar el horario, primero define a qué horas estudia el colegio." action="Definir la jornada" onClick={() => onOpen("shifts")} />
    }

    const nameOf = (id: string) => {
        const teacher = teachers.find((t) => t.id === id)
        return teacher ? teacherLabel(teacher) : "Un docente"
    }
    const lessons = draft?.lessons ?? saved.data
    const outside = courses.filter(
        (c) => outsideShift(lessons.filter((l) => byId.get(l.classId)?.course === c.name), c.shift ? [c.shift] : []).length > 0
    )
    const clashes = teachersWithClashes(lessons, byId)
    const withoutTeacher = classes.filter((c) => !c.teacherId).length

    const handlePropose = async () => {
        try {
            setDraft({ ...(await propose.mutateAsync()), isAdjusted: false })
        } catch (err) {
            sileo.error({ title: "No pudimos generar el horario", description: getApiErrorMessage(err) })
        }
    }

    const handleAdjust = (next: TimetableLesson[]) =>
        setDraft({ lessons: next, unplaced: stillUnplaced(draft?.unplaced ?? [], byId, next), isAdjusted: true })

    const handleSave = async () => {
        if (!draft) return
        try {
            await save.mutateAsync(draft.lessons)
            setDraft(null)
            sileo.success({ title: "Horario guardado", description: "Cada docente lo ve en su agenda y en la asistencia de sus clases." })
        } catch (err) {
            sileo.error({ title: "No pudimos guardar el horario", description: getApiErrorMessage(err) })
        } finally {
            setIsConfirming(false)
        }
    }

    const generate = (label: string, variant: "default" | "outline" = "default") => (
        <Button type="button" variant={variant} className="shrink-0" onClick={handlePropose} disabled={propose.isPending}>
            {propose.isPending && <Loader2 className="size-4 animate-spin" />}
            {label}
        </Button>
    )

    return (
        <div className="space-y-4">
            <MissingClassesNotice yearId={yearId} />

            {draft ? (
                <>
                    <TimetableDraftBar
                        title={draft.isAdjusted ? "Cambios sin guardar" : "Propuesta sin guardar"}
                        description={draftText(draft, withoutTeacher)}
                        canSave={draft.lessons.length > 0 && outside.length === 0 && clashes.length === 0}
                        isSaving={save.isPending}
                        onDiscard={() => setDraft(null)}
                        onSave={() => {
                            setReplaces(saved.data.length > 0)
                            setIsConfirming(true)
                        }}
                    />
                    <UnplacedList messages={unplacedMessages(draft.unplaced, byId, nameOf)} onFix={onOpen} />
                </>
            ) : (
                <>
                    {saved.data.length === 0 ? (
                        <EmptyState
                            icon={<CalendarClock />}
                            title="Aún no hay horario"
                            description="Lo armamos con la jornada, las horas de cada asignatura y los docentes de cada clase. Lo revisas antes de guardarlo."
                            action={generate("Generar horario")}
                        />
                    ) : (
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-sm text-muted-foreground">Este es el horario guardado del colegio.</p>
                            {generate("Generar de nuevo", "outline")}
                        </div>
                    )}
                </>
            )}

            {outside.length > 0 && (
                <PendingNotice
                    text={`Hay clases por fuera de la jornada en ${outside.map((c) => c.name).join(", ")}. Muévelas a una hora de la jornada o genera el horario de nuevo.`}
                />
            )}
            {clashes.length > 0 && (
                <PendingNotice
                    text={`${clashes.map(nameOf).join(", ")}: ${clashes.length === 1 ? "tiene" : "tienen"} dos clases a la misma hora. Mueve una de ellas o genera el horario de nuevo.`}
                />
            )}

            {(draft || lessons.length > 0) && <TimetableView lessons={lessons} classes={classes} courses={courses} teachers={teachers} onAdjust={handleAdjust} />}

            <ConfirmDialog
                open={isConfirming}
                onOpenChange={setIsConfirming}
                tag="Horario escolar"
                title={replaces ? "¿Reemplazas el horario guardado?" : "¿Guardas este horario?"}
                description="Queda para todos los cursos del año. Si algún docente ya puso el horario de su clase, lo cambiamos por este."
                confirmLabel="Guardar horario"
                isPending={save.isPending}
                onConfirm={handleSave}
            />
        </div>
    )
}

function draftText({ lessons, isAdjusted }: TimetableDraft, withoutTeacher: number): string {
    if (isAdjusted) return "Moviste clases a mano. Guarda el horario para que cada docente vea los cambios."
    if (lessons.length === 0) return "No pudimos ubicar ninguna hora. Abajo te contamos qué falta."
    const placed = `Ubicamos ${lessons.length === 1 ? "1 hora" : `${lessons.length} horas`} de clase sin cruces de curso, docente ni salón.`
    if (withoutTeacher === 0) return placed
    return `${placed} ${withoutTeacher === 1 ? "Hay 1 clase" : `Hay ${withoutTeacher} clases`} sin docente: cuando se lo asignes puede haber cruces.`
}
