import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { RecoveryRuleCard } from "@/components/application/academic/recovery-rule-card"
import { GradingScaleTab } from "@/components/application/settings/institutional/grading-scale-tab"

export default function AcademicGradingScalePage() {
    return (
        <AcademicPageWrapper tabId="grading-scale">
            <div className="space-y-6">
                <RecoveryRuleCard />
                <GradingScaleTab />
            </div>
        </AcademicPageWrapper>
    )
}
