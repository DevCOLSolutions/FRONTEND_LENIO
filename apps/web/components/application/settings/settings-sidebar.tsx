"use client"

import React, { useState } from "react"
import Link from "next/link"
import { useParams, usePathname } from "next/navigation"
import { Search } from "lucide-react"
import { Input } from "@workspace/ui/components/input"
import {
    SidebarGroup,
    SidebarGroupLabel,
    SidebarMenu,
    SidebarMenuItem,
    SidebarMenuButton,
} from "@workspace/ui/components/sidebar"
import { useWorkspaceStore } from "@/store/workspace-store"
import { SETTINGS_TABS, SettingsTabId } from "@/lib/settings-tabs"
import { cn } from "@workspace/ui/lib/utils"

export function SettingsSidebar() {
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const { nanoId } = useParams<{ nanoId: string }>()
    const pathname = usePathname()
    const [searchQuery, setSearchQuery] = useState("")

    const cleanPath = ((pathname || "").split("?")[0] ?? "").replace(/\/+$/, "")
    const settingsPrefix = nanoId ? `/w/${nanoId}/settings` : "/settings"

    let currentSection: string | undefined
    if (cleanPath === settingsPrefix || cleanPath === `${settingsPrefix}/general`) {
        currentSection = "general"
    } else if (cleanPath.startsWith(`${settingsPrefix}/`)) {
        const afterPrefix = cleanPath.slice(settingsPrefix.length).replace(/^\//, "")
        currentSection = afterPrefix.split("/")[0] ?? "general"
    }

    const activeTab: SettingsTabId = (currentSection as SettingsTabId) || "general"

    const getTabHref = (tabId: SettingsTabId) => {
        if (!nanoId) return "#"
        if (tabId === "general") {
            return `/w/${nanoId}/settings`
        }
        return `/w/${nanoId}/settings/${tabId}`
    }

    const visibleTabs = SETTINGS_TABS.filter((tab) => tab.category !== "institutional")

    const filteredTabs = visibleTabs.filter(
        (tab) =>
            tab.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
            tab.description.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const tabGroups = [
        {
            id: "general",
            label: "General y perfil",
            tabs: filteredTabs.filter((t) => t.category === "general"),
        },
        {
            id: "academic",
            label: "Académico y gestión",
            tabs: filteredTabs.filter((t) => t.category === "academic"),
        },
        {
            id: "ai",
            label: "IA y asistentes",
            tabs: filteredTabs.filter((t) => t.category === "ai"),
        },
        {
            id: "preferences",
            label: "Preferencias",
            tabs: filteredTabs.filter((t) => t.category === "preferences"),
        },
        {
            id: "system",
            label: "Datos y sistema",
            tabs: filteredTabs.filter((t) => t.category === "system"),
        },
    ]

    return (
        <div className="w-72 border-r border-sidebar-border flex flex-col shrink-0 min-h-0 overflow-hidden">
            <div className="px-4 py-3 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
                <div>
                    <h2 className="text-sm  text-foreground tracking-tight">Configuración del espacio</h2>
                </div>
            </div>

            <div className="p-2 border-b border-sidebar-border">
                <div className="relative">
                    <Search className="absolute left-2.5 top-2 size-4 text-muted-foreground pointer-events-none" />
                    <Input
                        placeholder="Buscar configuración..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-8 bg-background/80 border-sidebar-border rounded-md focus-visible:bg-background placeholder:text-muted-foreground transition-colors"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto">
                {tabGroups.map((group) => {
                    if (group.tabs.length === 0) return null

                    return (
                        <div
                            key={group.id}
                            className="p-2 border-b border-sidebar-border last:border-b-0"
                        >
                            <SidebarGroup className="p-0">
                                <SidebarGroupLabel className="flex items-center justify-between text-xs uppercase font-mono tracking-wider text-muted-foreground/70 px-2.5 h-6 select-none">
                                    <span>{group.label}</span>

                                </SidebarGroupLabel>
                                <SidebarMenu className="gap-0.5">
                                    {group.tabs.map((tab) => {
                                        const isActive = activeTab === tab.id
                                        const isDanger = tab.id === "danger"

                                        return (
                                            <SidebarMenuItem key={tab.id}>
                                                <SidebarMenuButton
                                                    asChild
                                                    isActive={isActive}
                                                    className={cn(
                                                        "cursor-pointer text-sm h-6 px-2.5 transition-colors flex gap-0.5 items-center w-full select-none group",
                                                        isActive
                                                            ? isDanger
                                                                ? "bg-destructive/10 text-destructive "
                                                                : " "
                                                            : isDanger
                                                                ? "hover:bg-destructive/10 hover:text-destructive "
                                                                : ""
                                                    )}
                                                >
                                                    <Link href={getTabHref(tab.id)} prefetch={true} className="flex items-center gap-2.5 w-full min-w-0">

                                                        <span className="truncate flex-1 ">{tab.label}</span>
                                                    </Link>
                                                </SidebarMenuButton>
                                            </SidebarMenuItem>
                                        )
                                    })}
                                </SidebarMenu>
                            </SidebarGroup>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
