"use client"

import Link from "next/link"
import { useParams, usePathname } from "next/navigation"
import { ContextPanel, ContextPanelItem } from "@workspace/ui/components/context-panel"
import { cn } from "@workspace/ui/lib/utils"
import { WORKSPACE_SETTINGS_GROUPS, groupHref, type WorkspaceSettingsGroupId } from "@/lib/workspace-settings-sections"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useWorkspaceStore } from "@/store/workspace-store"

/** Menú de configuración del espacio (a la izquierda, con el aspecto de los demás paneles) y el contenido del grupo elegido. */
export function WorkspaceSettingsShell({ children }: { children: React.ReactNode }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const pathname = (usePathname() ?? "").replace(/\/+$/, "")
    const base = `/w/${nanoId}/settings`
    const segment = pathname.startsWith(`${base}/`) ? pathname.slice(base.length + 1).split("/")[0] : ""
    const active = (WORKSPACE_SETTINGS_GROUPS.find((g) => g.id === segment)?.id ?? "space") as WorkspaceSettingsGroupId
    const current = WORKSPACE_SETTINGS_GROUPS.find((g) => g.id === active)!
    // La papelera y Quality son solo del propietario y los administradores; Quality, además, solo de espacios institucionales.
    const canManage = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    const isInstitutional = useIsInstitutionalWorkspace()
    const groups = WORKSPACE_SETTINGS_GROUPS.filter((g) => (g.id === "quality" ? canManage && isInstitutional : g.id !== "trash" || canManage))

    return (
        <div className="flex h-full min-h-0 flex-1 overflow-hidden">
            <ContextPanel title="Configuración" className="w-72">
                {groups.map(({ id, label, icon }) => (
                    <ContextPanelItem key={id} label={label} href={groupHref(nanoId, id)} icon={icon} active={active === id} linkComponent={Link} />
                ))}
            </ContextPanel>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                {/* En pantallas pequeñas el panel se oculta: el menú pasa a una fila */}
                <nav aria-label="Configuración del espacio" className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 lg:hidden">
                    {groups.map(({ id, label }) => (
                        <Link
                            key={id}
                            href={groupHref(nanoId, id)}
                            aria-current={active === id ? "page" : undefined}
                            className={cn(
                                "whitespace-nowrap rounded-lg px-3 py-1.5 text-sm",
                                active === id ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-accent/60"
                            )}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
                <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-12 pb-6">
                    <div className="mx-auto max-w-3xl space-y-8 pb-24">
                        <header className="space-y-1.5">
                            <h1 className="text-3xl font-semibold tracking-tight text-foreground">{current.label}</h1>
                            <p className="text-base text-muted-foreground">{current.description}</p>
                        </header>
                        {children}
                    </div>
                </div>
            </div>
        </div>
    )
}
