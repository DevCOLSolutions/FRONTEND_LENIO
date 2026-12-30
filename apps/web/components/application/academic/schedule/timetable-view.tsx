"use client"

import { useMemo, useState } from "react"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import type { SchoolShiftDto } from "@/lib/academic/school-shifts"
import { teacherLabel, type SchoolTeacher } from "@/lib/academic/school-teachers"
import { missingHours, outsideShift, type TimetableLesson } from "@/lib/academic/timetable"
import { applyMove, isPicked, moveOption, removeLesson, type PickedLesson, type TimetablePlace } from "@/lib/academic/timetable-moves"
import type { WorkloadClass } from "@/lib/academic/workload"
import { TimetableAdjustBar } from "./timetable-adjust-bar"
import { TimetableGrid } from "./timetable-grid"

export interface CourseShift {
    name: string
    room?: string
    shift: SchoolShiftDto | undefined
}

interface TimetableViewProps {
    lessons: TimetableLesson[]
    classes: WorkloadClass[]
    courses: CourseShift[]
    teachers: SchoolTeacher[]
    /** Recibe el horario con cada cambio hecho a mano. Todavía no se guarda. */
    onAdjust: (lessons: TimetableLesson[]) => void
}

/** El horario de un curso o de un docente, a elección. En el de un curso se mueven las clases a mano. */
export function TimetableView({ lessons, classes, courses, teachers, onAdjust }: TimetableViewProps) {
    const [by, setBy] = useState<"course" | "teacher">("course")
    const [courseName, setCourseName] = useState("")
    const [teacherId, setTeacherId] = useState("")
    const [picked, setPicked] = useState<PickedLesson | null>(null)

    const byId = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes])
    const names = useMemo(() => new Map(teachers.map((t) => [t.id, teacherLabel(t)])), [teachers])
    const rooms = useMemo(() => new Map(courses.flatMap((c) => (c.room ? [[c.name, c.room] as const] : []))), [courses])
    const withClasses = teachers.filter((t) => classes.some((c) => c.teacherId === t.id))

    const course = courses.find((c) => c.name === courseName) ?? courses[0]
    const teacher = withClasses.find((t) => t.id === teacherId) ?? withClasses[0]
    const isCourse = by === "course" || !teacher

    const shown = classes.filter((c) => (isCourse ? c.course === course?.name : c.teacherId === teacher.id))
    const shownIds = new Set(shown.map((c) => c.id))
    const visible = lessons.filter((l) => shownIds.has(l.classId))
    // Un docente puede dictar en dos jornadas.
    const shifts = isCourse
        ? [course?.shift]
        : courses.filter((c) => shown.some((s) => s.course === c.name)).map((c) => c.shift)
    const missing = missingHours(shown, visible)

    const context = { classes: byId, rooms }
    const show = <T,>(change: (value: T) => void) => (value: T) => {
        setPicked(null)
        change(value)
    }
    const isInShift = (place: TimetablePlace) => Boolean(course?.shift) && outsideShift([{ ...place, classId: "" }], [course!.shift!]).length === 0
    const optionAt = (place: TimetablePlace) => {
        if (!picked || !isInShift(place)) return null
        const option = moveOption(lessons, picked, place, context)
        // Al cambiar dos clases, la otra no puede quedar por fuera de la jornada.
        return option?.kind === "swap" && picked.from && !isInShift(picked.from) ? null : option
    }
    const adjustTo = (next: TimetableLesson[]) => {
        setPicked(null)
        onAdjust(next)
    }

    return (
        <section className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SegmentedControl
                    ariaLabel="Ver el horario"
                    value={isCourse ? "course" : "teacher"}
                    onValueChange={show(setBy)}
                    options={[
                        { value: "course", label: "Por curso" },
                        { value: "teacher", label: "Por docente", disabled: withClasses.length === 0 },
                    ]}
                    className="shrink-0 self-start"
                />
                <Select value={isCourse ? course?.name : teacher.id} onValueChange={show(isCourse ? setCourseName : setTeacherId)}>
                    <SelectTrigger className="sm:w-64" aria-label={isCourse ? "Curso" : "Docente"}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {isCourse
                            ? courses.map((c) => (
                                  <SelectItem key={c.name} value={c.name}>
                                      {c.name}
                                  </SelectItem>
                              ))
                            : withClasses.map((t) => (
                                  <SelectItem key={t.id} value={t.id}>
                                      {teacherLabel(t)}
                                  </SelectItem>
                              ))}
                    </SelectContent>
                </Select>
                <p className="text-sm text-muted-foreground">
                    {visible.length === 1 ? "1 hora" : `${visible.length} horas`} a la semana
                    {isCourse && course?.room && ` · ${course.room}`}
                </p>
            </div>
            {isCourse && course?.shift && (
                <TimetableAdjustBar
                    missing={missing}
                    picked={picked ? byId.get(picked.classId) : undefined}
                    onRemove={picked?.from ? () => adjustTo(removeLesson(lessons, picked)) : undefined}
                    onCancel={() => setPicked(null)}
                    onPickMissing={(classId) => setPicked({ classId, from: null })}
                />
            )}
            {!isCourse && missing.length > 0 && (
                <p className="text-sm text-muted-foreground">
                    Faltan por ubicar: {missing.map((m) => `${m.class.name} (${m.hours === 1 ? "1 hora" : `${m.hours} horas`})`).join(", ")}.
                </p>
            )}
            <TimetableGrid
                adjust={
                    isCourse
                        ? {
                              isPicking: picked !== null,
                              isPicked: (l) => isPicked(picked, l),
                              onPick: (l) => setPicked(isPicked(picked, l) ? null : { classId: l.classId, from: { day: l.day, startTime: l.startTime, endTime: l.endTime } }),
                              optionAt,
                              onPlace: (place) => picked && adjustTo(applyMove(lessons, picked, place, byId)),
                          }
                        : undefined
                }
                shifts={[...new Set(shifts)].filter((s) => s !== undefined)}
                lessons={visible.map((l) => {
                    const c = byId.get(l.classId)!
                    return isCourse
                        ? { ...l, title: c.subject, subtitle: c.teacherId ? (names.get(c.teacherId) ?? "Sin docente") : "Sin docente" }
                        : { ...l, title: c.course, subtitle: c.subject }
                })}
            />
        </section>
    )
}
