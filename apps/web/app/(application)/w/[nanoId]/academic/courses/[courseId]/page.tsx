"use client"

import { Suspense } from "react"
import { useParams } from "next/navigation"
import { CourseDetailView } from "@/components/application/academic/course-detail"

export default function AcademicCoursesDetailPage() {
    const { nanoId, courseId } = useParams<{ nanoId: string; courseId: string }>()

    return (
        <Suspense fallback={null}>
            <CourseDetailView
                courseId={courseId}
                backUrl={`/w/${nanoId}/academic/courses`}
                backLabel="Cursos"
            />
        </Suspense>
    )
}

