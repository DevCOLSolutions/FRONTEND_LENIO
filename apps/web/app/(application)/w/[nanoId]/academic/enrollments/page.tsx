import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { EnrollmentsTab } from "@/components/application/settings/institutional/enrollments-tab"

export default function AcademicEnrollmentsPage() {
    return (
        <AcademicPageWrapper tabId="enrollments">
            <EnrollmentsTab />
        </AcademicPageWrapper>
    )
}
