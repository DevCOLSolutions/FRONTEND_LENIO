import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AreasSubjectsTab } from "@/components/application/settings/institutional/areas-subjects-tab"

export default function AcademicAreasPage() {
    return (
        <AcademicPageWrapper tabId="areas">
            <AreasSubjectsTab />
        </AcademicPageWrapper>
    )
}
