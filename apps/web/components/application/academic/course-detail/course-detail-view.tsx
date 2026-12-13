"use client"

import { useEffect } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { useCourseGroupDetail, useCourseGroupStudents } from "@/hooks/academic/use-academic-hierarchy"
import { useCourseStore } from "@/store/course-store"
import { Button } from "@workspace/ui/components/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { ArrowLeft, School, Loader2, Users, BookOpen } from "lucide-react"
import { CourseDetailHeader } from "./course-detail-header"
import { CourseInfoCard } from "./course-info-card"
import { CourseCapacityCard } from "./course-capacity-card"
import { CourseStudentsTable } from "./course-students-table"
import { CourseSubjectsTable } from "./course-subjects-table"

export interface CourseDetailViewProps {
    courseId: string
    backUrl?: string
    backLabel?: string
}

export function CourseDetailView({
    courseId,
    backUrl,
    backLabel = "Cursos",
}: CourseDetailViewProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()
    const searchParams = useSearchParams()
    const requestedTab = searchParams.get("tab") === "subjects" ? "subjects" : "students"

    const { data: course, isLoading: isLoadingCourse } = useCourseGroupDetail(courseId)
    const { data: fallbackStudents = [], isLoading: isLoadingFallback } = useCourseGroupStudents(
        course && !course.enrolledStudents ? courseId : undefined
    )
    const students = course?.enrolledStudents ?? fallbackStudents
    const isLoadingStudents = isLoadingCourse || (!course?.enrolledStudents && isLoadingFallback)
    const setActiveCourse = useCourseStore((s) => s.setActive)

    useEffect(() => {
        if (course) {
            setActiveCourse(course)
        }
        return () => {
            setActiveCourse(null)
        }
    }, [course, setActiveCourse])

    const defaultBack = nanoId ? `/w/${nanoId}/academic/courses` : "/academic/courses"
    const handleBack = () => router.push(backUrl || defaultBack)

    if (isLoadingCourse) {
        return (
            <div className="flex flex-col h-full items-center justify-center gap-3 text-muted-foreground min-h-[300px]">
                <Loader2 className="size-5 animate-spin" />
                <span className="text-xs">Cargando información del curso...</span>
            </div>
        )
    }

    if (!course) {
        return (
            <div className="flex flex-col h-full items-center justify-center gap-3 min-h-[300px]">
                <div className="size-12 rounded-lg border border-border bg-muted/30 flex items-center justify-center">
                    <School className="size-5 text-muted-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">No se encontró el curso</p>
                <Button size="sm" variant="outline" onClick={handleBack} className="gap-1.5">
                    <ArrowLeft className="size-4" />
                    Volver a Cursos
                </Button>
            </div>
        )
    }

    const enrolled = course.enrolledStudentsCount ?? students.length

    return (
        <div className="flex-1 overflow-y-auto min-h-0">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-11 pb-6 sm:pb-8 space-y-6 animate-in fade-in-50">
                <CourseDetailHeader
                    course={course}
                    onBack={handleBack}
                    backLabel={backLabel}
                />

                <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                    <div className="col-span-12 md:col-span-7">
                        <CourseInfoCard course={course} />
                    </div>

                    <div className="col-span-12 md:col-span-5">
                        <CourseCapacityCard
                            enrolled={enrolled}
                            capacity={course.capacity}
                        />
                    </div>

                    <div className="col-span-12">
                        <Tabs defaultValue={requestedTab} className="w-full space-y-4">
                            <TabsList className="bg-muted/40 p-1 border border-border rounded-lg h-9">
                                <TabsTrigger value="students" className="text-xs gap-2 rounded-md">
                                    <Users className="size-4" />
                                    <span>Estudiantes ({enrolled})</span>
                                </TabsTrigger>
                                <TabsTrigger value="subjects" className="text-xs gap-2 rounded-md">
                                    <BookOpen className="size-4" />
                                    <span>Plan de estudios{typeof course.subjectsCount === "number" ? ` (${course.subjectsCount})` : ""}</span>
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="students" className="m-0">
                                <CourseStudentsTable
                                    students={students}
                                    isLoading={isLoadingStudents}
                                    enrolledCount={enrolled}
                                />
                            </TabsContent>

                            <TabsContent value="subjects" className="m-0">
                                <CourseSubjectsTable course={course} />
                            </TabsContent>
                        </Tabs>
                    </div>
                </div>
            </div>
        </div>
    )
}
