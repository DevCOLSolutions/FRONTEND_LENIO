import { Suspense } from "react"
import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { AnnualSubjectsTab } from "@/components/application/settings/institutional/annual-subjects-tab"

export default function AcademicSubjectsPage() {
    return (
        <AcademicPageWrapper tabId="subjects">
            <Suspense fallback={null}>
                <AnnualSubjectsTab />
            </Suspense>
        </AcademicPageWrapper>
    )
}
