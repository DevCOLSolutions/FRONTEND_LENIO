"use client"

import { useMemo, useState } from "react"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { useAcademicGrades, useCourseGroups } from "@/hooks/academic/use-academic-hierarchy"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useSchoolShifts } from "@/hooks/academic/use-school-shifts"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import type { SchoolShiftDto } from "@/lib/academic/school-shifts"
import type { AcademicGrade, CourseGroup, EducationalStage } from "@/types/academic-hierarchy"
import type { AreaItem } from "@/types/curriculum"
import { ShiftsEditor } from "./shifts-editor"
import { TimetableTab } from "./timetable-tab"
import type { CourseShift } from "./timetable-view"
import { WeeklyHoursTable } from "./weekly-hours-table"

const gradeOf = (course: CourseGroup & { academicGradePublicId?: string }) => course.academicGradePublicId || course.academicGradeId
// Al cambiar de pestaña conservamos lo que la persona no ha guardado.
const PANEL = "mt-4 data-[state=inactive]:hidden"

/** Horario escolar: la jornada, las horas de cada asignatura y el horario de cada curso. */
export function SchoolSchedule() {
    const { selectedYear } = useAcademicYears()
    const yearId = selectedYear?.id
    const shifts = useSchoolShifts(yearId)
    const curriculum = useCurriculum({ academicYearId: yearId })
    const { data: allGrades } = useAcademicGrades()
    const { data: courses } = useCourseGroups(undefined, yearId)

    // Solo los grados con cursos este año: los demás no tienen horario.
    const grades = useMemo(() => {
        const withCourses = new Set((courses ?? []).map(gradeOf))
        return (allGrades ?? []).filter((g) => withCourses.has(g.id))
    }, [allGrades, courses])
    const stages = useMemo(() => [...new Set(grades.map((g) => g.stage))], [grades])

    if (shifts.isError || curriculum.isError) {
        return <Notice>No pudimos cargar la información del horario. Actualiza la página e inténtalo de nuevo.</Notice>
    }
    if (!yearId || !shifts.data || !allGrades || !courses || curriculum.isLoading) return <Skeleton className="h-64 w-full rounded-lg" />
    if (grades.length === 0) return <Notice>Este año lectivo todavía no tiene cursos. Créalos primero para definir su horario.</Notice>

    return <ScheduleTabs key={yearId} yearId={yearId} shifts={shifts.data} areas={curriculum.data?.areas ?? []} grades={grades} stages={stages} courses={courses} />
}

interface ScheduleTabsProps {
    yearId: string
    shifts: SchoolShiftDto[]
    areas: AreaItem[]
    grades: AcademicGrade[]
    stages: EducationalStage[]
    courses: CourseGroup[]
}

function ScheduleTabs({ yearId, shifts, areas, grades, stages, courses }: ScheduleTabsProps) {
    // Solo la primera vez: al guardar la jornada, la persona sigue donde estaba.
    const [tab, setTab] = useState(shifts.length > 0 ? "timetable" : "shifts")

    // En el orden de los grados, cada curso con la jornada de su nivel.
    const courseShifts = useMemo<CourseShift[]>(
        () =>
            grades.flatMap((g) =>
                courses
                    .filter((c) => gradeOf(c) === g.id)
                    .sort((a, b) => a.name.localeCompare(b.name, "es", { numeric: true }))
                    .map((c) => ({ name: c.name, room: c.classroom, shift: shifts.find((s) => s.stages.includes(g.stage)) }))
            ),
        [grades, courses, shifts]
    )

    return (
        <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="max-w-full justify-start overflow-x-auto">
                <TabsTrigger value="shifts">Jornada</TabsTrigger>
                <TabsTrigger value="hours">Horas por asignatura</TabsTrigger>
                <TabsTrigger value="timetable">Horario</TabsTrigger>
            </TabsList>
            <TabsContent value="shifts" forceMount className={PANEL}>
                <ShiftsEditor yearId={yearId} saved={shifts} stages={stages} />
            </TabsContent>
            <TabsContent value="hours" forceMount className={PANEL}>
                <WeeklyHoursTable yearId={yearId} areas={areas} grades={grades} shifts={shifts} />
            </TabsContent>
            <TabsContent value="timetable" forceMount className={PANEL}>
                <TimetableTab yearId={yearId} courses={courseShifts} onOpen={setTab} />
            </TabsContent>
        </Tabs>
    )
}

function Notice({ children }: { children: React.ReactNode }) {
    return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">{children}</p>
}
