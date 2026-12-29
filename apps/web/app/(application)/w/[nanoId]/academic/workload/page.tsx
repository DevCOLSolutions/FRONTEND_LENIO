import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { WorkloadTab } from "@/components/application/academic/workload/workload-tab"

export default function AcademicWorkloadPage() {
    return (
        <AcademicPageWrapper tabId="workload">
            <WorkloadTab />
        </AcademicPageWrapper>
    )
}
