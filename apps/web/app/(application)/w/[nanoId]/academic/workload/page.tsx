import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AcademicWorkloadTab } from "@/components/application/settings/institutional/academic-workload-tab"

export default function AcademicWorkloadPage() {
    return (
        <AcademicPageWrapper tabId="workload">
            <AcademicWorkloadTab />
        </AcademicPageWrapper>
    )
}
