import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { SchoolScheduleTab } from "@/components/application/settings/institutional/school-schedule-tab"

export default function AcademicSchedulePage() {
    return (
        <AcademicPageWrapper tabId="schedule">
            <SchoolScheduleTab />
        </AcademicPageWrapper>
    )
}
