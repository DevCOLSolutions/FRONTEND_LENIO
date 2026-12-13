import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AcademicYearsTab } from "@/components/application/academic/academic-years/academic-years-tab"

export default function AcademicTemporalityPage() {
    return (
        <AcademicPageWrapper tabId="academic-years">
            <AcademicYearsTab />
        </AcademicPageWrapper>
    )
}
