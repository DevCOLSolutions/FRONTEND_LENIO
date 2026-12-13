import { WorkspaceSettingsContainer } from "@/components/application/settings/workspace-settings-container"
import { SETTINGS_TABS, SettingsTabId } from "@/lib/settings-tabs"
import { notFound, redirect } from "next/navigation"

export default async function SettingsSectionPage({
    params,
}: {
    params: Promise<{ nanoId: string; section: string }>
}) {
    const { nanoId, section } = await params

    if (section === "general") {
        redirect(`/w/${nanoId}/settings`)
    }

    const INSTITUTIONAL_SECTIONS = [
        "students",
        "grades",
        "areas",
        "subjects",
        "courses",
        "enrollments",
        "academic-years",
        "workload",
        "schedule",
        "grading-scale",
        "institution",
        "members",
        "teams",
        "seats",
    ]

    if (INSTITUTIONAL_SECTIONS.includes(section)) {
        redirect(`/w/${nanoId}/academic/${section}`)
    }

    const isValid = SETTINGS_TABS.some((t) => t.id === section)

    if (!isValid) {
        notFound()
    }

    return <WorkspaceSettingsContainer initialSection={section as SettingsTabId} />
}
