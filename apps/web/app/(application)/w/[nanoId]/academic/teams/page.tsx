"use client"

import { AcademicPageWrapper } from "@/components/application/academic/academic-page-wrapper"
import { TeamsAreasTab } from "@/components/application/settings/institutional/teams-areas-tab"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useParams } from "next/navigation"

export default function AcademicTeamsPage() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const { nanoId } = useParams<{ nanoId: string }>()
    const wsId = activeWorkspace?.publicId || activeWorkspace?.nanoId || nanoId || ""

    return (
        <AcademicPageWrapper tabId="teams">
            <TeamsAreasTab wsId={wsId} />
        </AcademicPageWrapper>
    )
}
