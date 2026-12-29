"use client"

import { sileo } from "sileo"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useCourseGroups } from "@/hooks/academic/use-academic-hierarchy"
import { useAssignCourseDirectors } from "@/hooks/academic/use-school-teachers"
import { teacherLabel, type SchoolTeacher } from "@/lib/academic/school-teachers"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { CourseGroup } from "@/types/academic-hierarchy"

const NOBODY = "none"

/** Un curso por fila y su director al lado. Se guarda al elegirlo. */
export function CourseDirectors({ yearId, teachers, canManage }: { yearId: string | undefined; teachers: SchoolTeacher[]; canManage: boolean }) {
    const { data: courses = [], isLoading } = useCourseGroups(undefined, yearId)
    const assign = useAssignCourseDirectors()

    if (isLoading) return <Skeleton className="h-72 w-full rounded-lg" />

    const choose = (course: CourseGroup, value: string) => {
        const teacher = teachers.find((t) => t.id === value)
        assign.mutate([{ courseId: course.id, teacherId: teacher?.id ?? null }], {
            onSuccess: () =>
                sileo.success({ title: `Guardamos el director de ${course.name}`, description: teacher ? teacherLabel(teacher) : "Quedó sin director." }),
            onError: (err) => sileo.error({ title: "No pudimos guardar el director", description: getApiErrorMessage(err) }),
        })
    }

    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {courses.length === 0 && <li className="p-6 text-sm text-muted-foreground">Aún no hay cursos en este año lectivo.</li>}
            {courses.map((course) => {
                const current = course.directorTeacherId ?? course.directorInvitationId
                const known = teachers.some((t) => t.id === current)
                return (
                    <li key={course.id} className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="min-w-0">
                            <p className="text-sm font-medium text-foreground">{course.name}</p>
                            <p className="text-xs text-muted-foreground">{course.academicGradeName}</p>
                        </div>
                        <Select value={known ? current! : NOBODY} onValueChange={(v) => choose(course, v)} disabled={!canManage || assign.isPending}>
                            <SelectTrigger className="w-full sm:w-80" aria-label={`Director de ${course.name}`}>
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NOBODY}>Sin director</SelectItem>
                                {teachers.map((t) => (
                                    <SelectItem key={t.id} value={t.id}>
                                        {teacherLabel(t)}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </li>
                )
            })}
        </ul>
    )
}
