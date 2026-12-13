"use client"

import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { InstitutionalInfoTab } from "@/components/application/settings/institutional/institutional-info-tab"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

export default function AcademicInstitutionPage() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const setActiveWorkspace = useWorkspaceStore((s) => s.setActive)
    const { nanoId } = useParams<{ nanoId: string }>()
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || nanoId || ""

    return (
        <AcademicPageWrapper tabId="institution">
            <InstitutionalInfoTab
                activeWorkspace={activeWorkspace}
                updateWorkspaceInStore={setActiveWorkspace}
                wsId={wsId}
            />
        </AcademicPageWrapper>
    )
}
