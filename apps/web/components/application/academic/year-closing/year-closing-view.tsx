"use client"

import { useState } from "react"
import { GraduationCap } from "lucide-react"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useActiveCourses } from "@/hooks/academic/use-active-courses"
import { useSchoolPermission } from "@/hooks/academic/use-positions"
import { useSchoolYear } from "@/hooks/academic/use-school-year"
import { useCourseYearGrades } from "@/hooks/academic/use-year-closing"
import { lostAreas, yearIssueText } from "@/lib/academic/year-closing"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { CourseGroup } from "@/types/academic-hierarchy"
import { CourseIssues } from "../report-cards/course-issues"
import { LabeledSelect } from "../report-cards/labeled-select"
import { YearStudents } from "./year-students"

/** El cierre del año: por curso, qué falta y quién perdió qué. */
export function YearClosingView() {
    const canManage = useSchoolPermission("ManageAcademics")
    const { year } = useSchoolYear()
    const courses = useActiveCourses(year?.id)

    if (!canManage) return <EmptyState icon={<GraduationCap />} title="El cierre del año lo hace quien organiza lo académico" description="Rectoría, coordinación o la administración del colegio." />
    if (!year || !courses) return <Skeleton className="h-64 w-full rounded-lg" />
    if (courses.length === 0) return <EmptyState icon={<GraduationCap />} title="Este año lectivo no tiene cursos" description="Créalos para ver cómo termina el año cada estudiante." />
    return <CourseYear key={year.id} courses={courses} />
}

function CourseYear({ courses }: { courses: CourseGroup[] }) {
    const [courseId, setCourseId] = useState(courses[0]!.publicId ?? courses[0]!.id)
    const [show, setShow] = useState("all")
    const { data, error, isError, refetch } = useCourseYearGrades(courseId)
    const students = data?.students.filter((s) => show === "all" || lostAreas(s).length > 0) ?? []

    return (
        <>
            <div className="grid gap-4 grid-cols-2">
                <LabeledSelect id="year-course" label="Curso" value={courseId} onChange={setCourseId} options={courses.map((c) => ({ value: c.publicId ?? c.id, label: c.name }))} />
                <LabeledSelect id="year-show" label="Mostrar" value={show} onChange={setShow} options={[{ value: "all", label: "Todos" }, { value: "lost", label: "Perdieron áreas" }]} />
            </div>
            {isError ? (
                <ErrorState description={getApiErrorMessage(error)} onRetry={() => refetch()} />
            ) : !data ? (
                <Skeleton className="h-64 w-full rounded-lg" />
            ) : (
                <>
                    <CourseIssues issues={data.issues.map(yearIssueText)} note={data.isDraft ? "Mientras tanto, esas asignaturas no tienen definitiva del año." : undefined} />
                    {data.students.length === 0 ? (
                        <EmptyState icon={<GraduationCap />} title="Este curso no tiene estudiantes" description="Matricúlalos en el curso para ver sus definitivas." />
                    ) : students.length === 0 ? (
                        <EmptyState icon={<GraduationCap />} title={data.isDraft ? "Hasta ahora nadie ha perdido un área" : "Nadie perdió un área"} description={data.isDraft ? "Todavía faltan definitivas en este curso." : "Todos los estudiantes de este curso aprobaron el año."} />
                    ) : (
                        <YearStudents students={students} decimals={data.decimals} />
                    )}
                </>
            )}
        </>
    )
}
