"use client"

import Link from "next/link"
import { Settings } from "lucide-react"
import { LenioLabIcon } from "@/components/application/icons/lenio-lab-icon"
import { LenioQualityIcon } from "@/components/application/icons/lenio-quality-icon"
import { AppRail, type RailItemData } from "@workspace/ui/components/app-rail"
import { useContextPanelStore } from "@/store/context-panel-store"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { showsQualityInMenu } from "@/lib/quality"
import { useWorkspaceNav } from "./workspace-nav"
import { LayoutGridPlus } from "./layout-grid-plus-icon"
import { MoreAppsMenu, useMoreApps } from "./more-apps-menu"

/** Riel de módulos del workspace: navegación principal, siempre visible. */
export function WorkspaceRail() {
    const { nanoId, isActive, modules } = useWorkspaceNav()
    const toggle = useContextPanelStore((s) => s.toggle)
    const setOpen = useContextPanelStore((s) => s.setOpen)

    const moreApps = useMoreApps()
    const showsQuality = showsQualityInMenu(useQualityStatus().data)

    const items: RailItemData[] = [
        ...modules.filter((m) => !m.hiddenInRail).map((m) => ({
            key: m.key,
            label: m.label,
            icon: m.icon,
            href: m.href,
            active: m.active,
            // Tocar el módulo activo muestra u oculta su panel; otro módulo lo abre.
            onClick: m.active ? toggle : () => setOpen(true),
        })),
        {
            key: "lab",
            label: "Lenio Lab",
            icon: LenioLabIcon,
            href: nanoId ? `/w/${nanoId}/lab` : "#",
            dividerBefore: true,
            active: isActive("lab"),
        },
        ...(showsQuality
            ? [{ key: "quality", label: "Quality", icon: LenioQualityIcon, href: nanoId ? `/w/${nanoId}/quality` : "#", active: isActive("quality") }]
            : []),
        {
            key: "more-apps",
            label: "Más Apps",
            icon: LayoutGridPlus,
            // Lenio Lab ya tiene su propio ítem: solo se marca "Más Apps" para las demás apps.
            active: moreApps.some((app) => app.key !== "lab" && isActive(app.path)),
            wrap: (node) => <MoreAppsMenu nanoId={nanoId}>{node}</MoreAppsMenu>,
        },
    ]

    const footerItems: RailItemData[] = [
        {
            key: "settings",
            label: "Configuración",
            icon: Settings,
            href: nanoId ? `/w/${nanoId}/settings` : "#",
            active: isActive("settings"),
        },
    ]

    return <AppRail items={items} footerItems={footerItems} linkComponent={Link} />
}
