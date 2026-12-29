import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { SchoolSchedule } from "@/components/application/academic/schedule/school-schedule"

export default function AcademicSchedulePage() {
    return (
        <AcademicPageWrapper tabId="schedule">
            <SchoolSchedule />
        </AcademicPageWrapper>
    )
}
