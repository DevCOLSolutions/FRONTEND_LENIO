import { notFound, redirect } from "next/navigation"
import { SpaceSection } from "@/components/application/settings/workspace/space-section"
import { QualitySection } from "@/components/application/settings/workspace/quality-section"
import { TrashSection } from "@/components/application/settings/workspace/trash-section"
import { AiSection, IrreversibleSection, PrivacySection, SoonSection } from "@/components/application/settings/workspace/other-sections"
import { LEGACY_SECTION_TO_GROUP, groupHref, type WorkspaceSettingsGroupId } from "@/lib/workspace-settings-sections"

// Secciones de gestión institucional que viven en Académico
const INSTITUTIONAL_SECTIONS = [
    "students", "grades", "areas", "subjects", "courses", "enrollments", "academic-years",
    "workload", "schedule", "grading-scale", "institution", "members", "teams", "seats",
]

export default async function SettingsSectionPage({ params }: { params: Promise<{ nanoId: string; section: string }> }) {
    const { nanoId, section } = await params

    if (INSTITUTIONAL_SECTIONS.includes(section)) redirect(`/w/${nanoId}/academic/${section}`)

    // Rutas anteriores: se llevan al grupo donde ahora viven
    const legacy = LEGACY_SECTION_TO_GROUP[section]
    if (legacy && legacy !== section) redirect(groupHref(nanoId, legacy))

    const group = section as WorkspaceSettingsGroupId
    switch (group) {
        case "space":
            redirect(groupHref(nanoId, "space"))
        case "ai":
            return <AiSection />
        case "quality":
            return <QualitySection />
        case "soon":
            return <SoonSection />
        case "privacy":
            return <PrivacySection />
        case "trash":
            return <TrashSection />
        case "irreversible":
            return <IrreversibleSection />
        default:
            notFound()
    }
}
