import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { ReportCardsView } from "@/components/application/academic/report-cards/report-cards-view"

export default function AcademicReportCardsPage() {
    return (
        <AcademicPageWrapper tabId="report-cards">
            <ReportCardsView />
        </AcademicPageWrapper>
    )
}
