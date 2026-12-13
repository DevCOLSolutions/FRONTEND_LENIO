import { Suspense } from "react"
import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { CoursesTab } from "@/components/application/settings/institutional/courses-tab"

export default function AcademicCoursesPage() {
    return (
        <AcademicPageWrapper tabId="courses">
            <Suspense fallback={null}>
                <CoursesTab />
            </Suspense>
        </AcademicPageWrapper>
    )
}
