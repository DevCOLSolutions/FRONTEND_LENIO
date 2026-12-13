"use client"

import { useParams } from "next/navigation"
import { CourseDetailView } from "@/components/application/academic/course-detail"

export default function SettingsCourseDetailPage() {
    const { nanoId, courseId } = useParams<{ nanoId: string; courseId: string }>()

    return (
        <CourseDetailView
            courseId={courseId}
            backUrl={`/w/${nanoId}/settings/grades`}
            backLabel="Grados y Cursos"
        />
    )
}