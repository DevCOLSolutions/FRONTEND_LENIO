"use client"

import React, { useState, useCallback } from "react"
import Link from "next/link"
import { useQueryClient } from "@tanstack/react-query"
import {
    CalendarDays,
    BookOpen,
    Users2,
    PackageOpen,
    MessageSquare,
    FileStack,
    Settings,
    HelpCircle,
    House,
    GraduationCap,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useSidebarNavigation } from "@/hooks/workspace/sidebar/use-sidebar-navigation"
import { useSidebarModeStore } from "@/store/sidebar-mode-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { SidebarModeSelector } from "./sidebar-mode-selector"

const navItems = [
    { label: "Inicio", icon: House, path: "" },
    { label: "Calendario", icon: CalendarDays, path: "calendar" },
    { label: "Clases", icon: BookOpen, path: "classes" },
    { label: "Equipos", icon: Users2, path: "teams" },
    { label: "Repositorio", icon: PackageOpen, path: "repository" },
    { label: "Mensajes", icon: MessageSquare, path: "inbox" },
    { label: "Lenio Lab", icon: FileStack, path: "forms" },
]

export function AppSidebar() {
    const queryClient = useQueryClient()
    const { nanoId, isActive } = useSidebarNavigation()
    const mode = useSidebarModeStore((s) => s.mode)
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const [isHovered, setIsHovered] = useState(false)

    const wsId = activeWorkspace?.nanoId || activeWorkspace?.publicId || nanoId

    const handlePrefetch = useCallback(
        (path: string) => {
            if (!wsId) return
            if (path === "teams") {
                queryClient.prefetchQuery({
                    queryKey: queryKeys.teams.all(wsId),
                    queryFn: async () => {
                        const res = await apiClient.get<{ data?: unknown[] } | unknown[]>("/teams", {
                            workspaceId: wsId,
                            headers: { "X-Workspace-Id": wsId },
                        })
                        if (Array.isArray(res)) return res
                        return Array.isArray(res?.data) ? res.data : []
                    },
                    staleTime: 1000 * 60 * 5,
                })
            }
        },
        [queryClient, wsId]
    )

    const wsTypeStr = String(activeWorkspace?.type ?? "").toLowerCase()
    const isInstitutional = wsTypeStr === "institutional" || wsTypeStr === "2" || (activeWorkspace?.type as unknown) === 2

    const currentNavItems = [
        ...navItems,
        ...(isInstitutional
            ? [{ label: "Configuración Académica", icon: GraduationCap, path: "academic" }]
            : []),
    ]

    // Si el modo es hover, se expande con hover; si es expanded, siempre expandido; si es collapsed, nunca.
    const isExpanded = mode === "expanded" || (mode === "hover" && isHovered)
    const isFloatingOverlay = mode === "hover" && isHovered

    const getHref = (path: string) => {
        if (!nanoId) return "#"
        if (path === "") return `/w/${nanoId}`
        return `/w/${nanoId}/${path}`
    }

    const isSettingsActive = isActive("settings")

    return (
        <aside
            className={cn(
                "relative shrink-0 select-none z-30 transition-all duration-200 ease-out",
                mode === "expanded" ? "w-48" : "w-14"
            )}
            onMouseEnter={() => {
                if (mode === "hover") setIsHovered(true)
            }}
            onMouseLeave={() => {
                if (mode === "hover") setIsHovered(false)
            }}
        >
            {/* Contenedor del Sidebar: Flotante con sombra en modo hover, o fijo en el flujo */}
            <div
                className={cn(
                    "flex flex-col justify-between border-r h-[calc(100svh-3.5rem)] overflow-hidden transition-[width,box-shadow] duration-200 ease-out",
                    isFloatingOverlay
                        ? "absolute left-0 top-0 bottom-0 w-fit bg-sidebar shadow-sm z-40"
                        : mode === "expanded"
                            ? "w-fit"
                            : "w-14"
                )}
            >
                {/* Zona Superior: Navegación Principal */}
                <div className="flex-1 overflow-y-auto no-scrollbar flex flex-col gap-1 p-2">
                    {currentNavItems.map((item) => {
                        const Icon = item.icon
                        const active = isActive(item.path)
                        return (
                            <Link
                                key={item.path}
                                href={getHref(item.path)}
                                prefetch={true}
                                onMouseEnter={() => handlePrefetch(item.path)}
                                onFocus={() => handlePrefetch(item.path)}
                                className={cn(
                                    "w-full h-8 flex items-center transition-colors select-none text-left rounded-md group relative outline-hidden",
                                    active
                                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-xs"
                                        : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground"
                                )}
                                title={!isExpanded ? item.label : undefined}
                            >
                                <div className="w-10 h-8 flex items-center justify-center shrink-0">
                                    <Icon
                                        className={cn(
                                            "size-4.5 shrink-0 transition-colors",
                                            active
                                                ? "text-foreground"
                                                : "text-foreground/80 group-hover:text-foreground/70"
                                        )}
                                    />
                                </div>
                                <div
                                    className={cn(
                                        "overflow-hidden whitespace-nowrap flex-1 min-w-0 pr-2",
                                        isExpanded
                                            ? "opacity-100 translate-x-0 transition-[opacity,transform] duration-150 delay-75 ease-out text-foreground/80"
                                            : "opacity-0 -translate-x-1 w-0 pointer-events-none transition-[opacity] duration-75 ease-in text-transparent"
                                    )}
                                >
                                    <span className="text-sm font-normal text-foreground truncate">
                                        {item.label}
                                    </span>
                                </div>
                            </Link>
                        )
                    })}
                </div>

                {/* Zona Inferior: Configuración, Centro de Ayuda, Selector de Modo y Perfil */}
                <div className="shrink-0 flex flex-col gap-1 border-t border-sidebar-border p-2">
                    {/* Configuración */}
                    <Link
                        href={nanoId ? `/w/${nanoId}/settings` : "#"}
                        prefetch={true}
                        className={cn(
                            "w-full h-8 flex items-center transition-colors select-none text-left rounded-md group relative outline-hidden",
                            isSettingsActive
                                ? " text-sidebar-accent-foreground font-medium shadow-xs"
                                : "text-sidebar-foreground/75  hover:text-sidebar-accent-foreground"
                        )}
                        title={!isExpanded ? "Configuración" : undefined}
                    >
                        <div className="w-10 h-8 flex items-center justify-center shrink-0">
                            <Settings
                                className={cn(
                                    "size-4.5 shrink-0 transition-colors",
                                    isSettingsActive
                                        ? "text-sidebar-accent-foreground"
                                        : "text-sidebar-foreground/70 group-hover:text-sidebar-accent-foreground"
                                )}
                            />
                        </div>
                        <div
                            className={cn(
                                "overflow-hidden whitespace-nowrap flex-1 min-w-0 pr-2",
                                isExpanded
                                    ? "opacity-100 translate-x-0 transition-[opacity,transform] duration-150 delay-75 ease-out"
                                    : "opacity-0 -translate-x-1 w-0 pointer-events-none transition-[opacity] duration-75 ease-in"
                            )}
                        >
                            <span className="text-sm font-normal text-sidebar-foreground truncate">
                                Configuración
                            </span>
                        </div>
                    </Link>

                    {/* Centro de ayuda */}
                    <button
                        type="button"
                        onClick={() => { }}
                        className="w-full h-8 flex items-center transition-colors select-none text-left rounded-md group text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground cursor-pointer outline-hidden"
                        title={!isExpanded ? "Centro de ayuda" : undefined}
                    >
                        <div className="w-10 h-8 flex items-center justify-center shrink-0">
                            <HelpCircle className="size-4.5 shrink-0 text-sidebar-foreground/70 group-hover:text-sidebar-accent-foreground" />
                        </div>
                        <div
                            className={cn(
                                "overflow-hidden whitespace-nowrap flex-1 min-w-0 pr-2",
                                isExpanded
                                    ? "opacity-100 translate-x-0 transition-[opacity,transform] duration-150 delay-75 ease-out"
                                    : "opacity-0 -translate-x-1 w-0 pointer-events-none transition-[opacity] duration-75 ease-in"
                            )}
                        >
                            <span className="text-sm font-normal text-sidebar-foreground truncate">
                                Centro de ayuda
                            </span>
                        </div>
                    </button>

                    {/* Selector de modo de sidebar */}
                    <SidebarModeSelector isExpanded={isExpanded} />


                </div>
            </div>
        </aside>
    )
}