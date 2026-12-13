import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { GradesCoursesTab } from "@/components/application/settings/institutional/grades-courses-tab"

export default function AcademicGradesPage() {
    return (
        <AcademicPageWrapper tabId="grades">
            <GradesCoursesTab />
        </AcademicPageWrapper>
    )
}
