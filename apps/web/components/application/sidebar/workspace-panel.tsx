"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import { Ellipsis, Inbox, SlidersHorizontal } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { ContextPanel, ContextPanelItem } from "@workspace/ui/components/context-panel"
import { StorageIndicator } from "@/components/application/repository/storage-indicator"
import { useContextPanelStore } from "@/store/context-panel-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import WorkspaceSelect from "./workspace-select"
import { useWorkspaceNav } from "./workspace-nav"
import { WorkspaceClasses } from "./workspace-classes"
import { WorkspaceYears } from "./workspace-years"
import { AgendaPanel } from "./agenda-panel"
import { FavoritesSection, LenioLabSection, RepositoryRecents, WorkspaceAgents, WorkspaceRecents, WorkspaceTeams } from "./workspace-panel-sections"

/**
 * Panel contextual del módulo activo. Se oculta cuando el módulo tiene un solo
 * enlace (el riel ya lleva directo a él) o cuando la ruta no pertenece a ningún módulo.
 */
export function WorkspacePanel() {
    const { activeModule, nanoId } = useWorkspaceNav()
    const pathname = usePathname()
    const open = useContextPanelStore((s) => s.open)
    const workspaces = useWorkspaceStore((s) => s.all)

    // La agenda tiene un solo enlace, pero su panel lleva el calendario y las categorías.
    if (!activeModule || (activeModule.key !== "agenda" && activeModule.links.length <= 1)) return null

    // El botón para abrir y cerrar el panel vive en la barra de la portada. En las demás pantallas no hay botón, así que el panel siempre se ve.
    const isHome = pathname === `/w/${nanoId}`
    const collapsed = isHome && !open

    // El panel sigue montado al cerrarse: el contenedor reduce su ancho y se ve cómo se recoge de derecha a izquierda.
    return (
        <div
            inert={collapsed}
            aria-hidden={collapsed}
            className={cn(
                "hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out motion-reduce:transition-none lg:block",
                collapsed ? "w-0" : "w-80"
            )}
        >
        <ContextPanel
            className="h-full"
            title={activeModule.title}
            actions={
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon-sm"
                            aria-label="Personalizar panel"
                            title="Personalizar panel"
                            className="text-muted-foreground"
                        >
                            <Ellipsis className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" side="bottom">
                        {/* Las opciones de personalización se definen después. */}
                        <DropdownMenuItem disabled>
                            <SlidersHorizontal className="size-4" />
                            Personalizar panel
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            }
            footer={activeModule.key === "resources" ? <StorageIndicator compact /> : undefined}
            // El selector de espacio y la bandeja solo van en el panel de la portada; en los demás está en la barra superior.
            subheader={
                activeModule.key !== "workspace" ? undefined : (
                <div>
                    <div className="flex items-center gap-2">
                        <div className="min-w-0 flex-1">
                            <WorkspaceSelect workspaces={workspaces} variant="full" side="bottom" />
                        </div>
                        <Button
                            asChild
                            variant="outline"
                            className="size-11 shrink-0 bg-card text-muted-foreground"
                        >
                            <Link
                                href={nanoId ? `/w/${nanoId}/inbox` : "#"}
                                aria-label="Bandeja de entrada"
                                title="Bandeja de entrada"
                            >
                                <Inbox className="size-5" />
                            </Link>
                        </Button>
                    </div>
                </div>
                )
            }
        >
            {activeModule.key === "resources" && <LenioLabSection />}
            {activeModule.key === "agenda" && <AgendaPanel />}
            {activeModule.key !== "agenda" && activeModule.links.map((link) =>
                activeModule.key === "workspace" && link.path === "classes" ? (
                    <WorkspaceClasses key="classes" link={link} />
                ) : activeModule.key === "workspace" && link.path === "school-years" ? (
                    <WorkspaceYears key="school-years" link={link} />
                ) : (
                    <ContextPanelItem
                        key={link.path || "home"}
                        label={link.label}
                        href={link.href}
                        icon={link.icon}
                        active={link.active}
                        linkComponent={Link}
                    />
                )
            )}
            {activeModule.key === "resources" && (
                <>
                    <FavoritesSection />
                    <RepositoryRecents />
                </>
            )}
            {activeModule.key === "workspace" && (
                <>
                    <FavoritesSection />
                    <WorkspaceTeams />
                    <WorkspaceRecents />
                    <WorkspaceAgents />
                </>
            )}
        </ContextPanel>
        </div>
    )
}
