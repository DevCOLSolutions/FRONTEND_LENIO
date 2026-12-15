"use client"

import Link from "next/link"
import { Ellipsis, Inbox, PanelLeftOpen, SlidersHorizontal } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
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
    const open = useContextPanelStore((s) => s.open)
    const setOpen = useContextPanelStore((s) => s.setOpen)
    const workspaces = useWorkspaceStore((s) => s.all)

    // La agenda tiene un solo enlace, pero su panel lleva el calendario y las categorías.
    if (!activeModule || (activeModule.key !== "agenda" && activeModule.links.length <= 1)) return null

    // Con el panel cerrado queda un botón superpuesto, arriba a la izquierda del contenedor.
    if (!open) {
        return (
            <Button
                type="button"
                variant="outline"
                size="icon-sm"
                onClick={() => setOpen(true)}
                aria-label="Mostrar panel"
                title="Mostrar panel"
                className="absolute top-2 left-2 z-20 bg-background text-muted-foreground shadow-xs"
            >
                <PanelLeftOpen className="size-4" />
            </Button>
        )
    }

    return (
        <ContextPanel
            title={activeModule.title}
            onClose={() => setOpen(false)}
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
                            <WorkspaceSelect workspaces={workspaces} fullWidth side="bottom" />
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
    )
}
