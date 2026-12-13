import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { GradingScaleTab } from "@/components/application/settings/institutional/grading-scale-tab"

export default function AcademicGradingScalePage() {
    return (
        <AcademicPageWrapper tabId="grading-scale">
            <GradingScaleTab />
        </AcademicPageWrapper>
    )
}
