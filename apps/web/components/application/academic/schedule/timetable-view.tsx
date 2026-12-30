"use client"

import { useMemo, useState } from "react"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import type { SchoolShiftDto } from "@/lib/academic/school-shifts"
import { teacherLabel, type SchoolTeacher } from "@/lib/academic/school-teachers"
import { missingHours, type TimetableLesson } from "@/lib/academic/timetable"
import type { WorkloadClass } from "@/lib/academic/workload"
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
}

/** El horario de un curso o de un docente, a elección. */
export function TimetableView({ lessons, classes, courses, teachers }: TimetableViewProps) {
    const [by, setBy] = useState<"course" | "teacher">("course")
    const [courseName, setCourseName] = useState("")
    const [teacherId, setTeacherId] = useState("")

    const byId = useMemo(() => new Map(classes.map((c) => [c.id, c])), [classes])
    const names = useMemo(() => new Map(teachers.map((t) => [t.id, teacherLabel(t)])), [teachers])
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

    return (
        <section className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <SegmentedControl
                    ariaLabel="Ver el horario"
                    value={isCourse ? "course" : "teacher"}
                    onValueChange={setBy}
                    options={[
                        { value: "course", label: "Por curso" },
                        { value: "teacher", label: "Por docente", disabled: withClasses.length === 0 },
                    ]}
                    className="self-start"
                />
                <Select value={isCourse ? course?.name : teacher.id} onValueChange={isCourse ? setCourseName : setTeacherId}>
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
            {missing.length > 0 && (
                <p className="text-sm text-muted-foreground">
                    Faltan por ubicar: {missing.map((m) => `${m.subject} (${m.hours === 1 ? "1 hora" : `${m.hours} horas`})`).join(", ")}.
                </p>
            )}
            <TimetableGrid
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
