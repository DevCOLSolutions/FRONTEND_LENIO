import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { StudentsDirectoryTab } from "@/components/application/settings/institutional/students-directory-tab"

export default function AcademicStudentsPage() {
    return (
        <AcademicPageWrapper tabId="students">
            <StudentsDirectoryTab />
        </AcademicPageWrapper>
    )
}
