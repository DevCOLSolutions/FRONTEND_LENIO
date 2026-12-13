import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { MembersRolesTab } from "@/components/application/settings/institutional/members-roles-tab"

export default function AcademicMembersPage() {
    return (
        <AcademicPageWrapper tabId="members">
            <MembersRolesTab />
        </AcademicPageWrapper>
    )
}
