"use client"

import Link from "next/link"
import { Settings } from "lucide-react"
import { AppRail, type RailItemData } from "@workspace/ui/components/app-rail"
import { useContextPanelStore } from "@/store/context-panel-store"
import { useWorkspaceNav } from "./workspace-nav"
import { LayoutGridPlus } from "./layout-grid-plus-icon"
import { MORE_APPS, MoreAppsMenu } from "./more-apps-menu"

/** Riel de módulos del workspace: navegación principal, siempre visible. */
export function WorkspaceRail() {
    const { nanoId, isActive, modules } = useWorkspaceNav()
    const toggle = useContextPanelStore((s) => s.toggle)
    const setOpen = useContextPanelStore((s) => s.setOpen)

    const items: RailItemData[] = [
        ...modules.map((m) => ({
            key: m.key,
            label: m.label,
            icon: m.icon,
            href: m.href,
            active: m.active,
            // Tocar el módulo activo muestra u oculta su panel; otro módulo lo abre.
            onClick: m.active ? toggle : () => setOpen(true),
        })),
        {
            key: "more-apps",
            label: "Más Apps",
            icon: LayoutGridPlus,
            dividerBefore: true,
            active: MORE_APPS.some((app) => isActive(app.path)),
            wrap: (node) => <MoreAppsMenu nanoId={nanoId}>{node}</MoreAppsMenu>,
        },
    ]

    const footerItems: RailItemData[] = [
        {
            key: "settings",
            label: "Ajustes",
            icon: Settings,
            href: nanoId ? `/w/${nanoId}/settings` : "#",
            active: isActive("settings"),
        },
    ]

    return <AppRail items={items} footerItems={footerItems} linkComponent={Link} />
}
