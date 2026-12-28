"use client"

import Link from "next/link"
import { useParams, usePathname } from "next/navigation"
import { ClipboardCheck, History, Network, Settings, ShieldCheck, Users } from "lucide-react"
import { ContextPanel, ContextPanelItem } from "@workspace/ui/components/context-panel"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { getApiErrorMessage } from "@/lib/api/translator"
import { qualityEntry } from "@/lib/quality"
import { QualityMemberView } from "./quality-member-view"
import { QualitySetup } from "./setup/quality-setup"

const SECTIONS = [
    { path: "", label: "Mapa de procesos", icon: Network },
    { path: "/pending", label: "Pendientes", icon: ClipboardCheck },
    { path: "/history", label: "Historial", icon: History },
    { path: "/people", label: "Personas y cargos", icon: Users },
    { path: "/settings", label: "Configuración", icon: Settings },
]

/** La app de Quality: el asistente la primera vez, el panel para quien administra y la vista de consulta para los demás. */
export function QualityShell({ children }: { children: React.ReactNode }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const pathname = (usePathname() ?? "").replace(/\/+$/, "")
    const isInstitutional = useIsInstitutionalWorkspace()
    const status = useQualityStatus()

    if (status.isError) {
        return (
            <ListPageTemplate title="Lenio Quality">
                <ErrorState description={getApiErrorMessage(status.error)} onRetry={() => status.refetch()} />
            </ListPageTemplate>
        )
    }
    if (isInstitutional && !status.data) {
        return (
            <ListPageTemplate title="Lenio Quality">
                <Skeleton className="h-64 w-full rounded-lg" />
            </ListPageTemplate>
        )
    }

    const entry = qualityEntry(status.data)
    if (entry === "setup") return <QualitySetup />
    const base = `/w/${nanoId}/quality`
    const isDocument = ["documents", "external", "forms", "records"].some((kind) => pathname.startsWith(`${base}/${kind}/`))
    // Un docente que responde por un documento, o lo aprueba, también entra a su página; igual quien llena un formato
    if (entry === "member") return isDocument ? <>{children}</> : <QualityMemberView />
    if (entry === "none") {
        return (
            <ListPageTemplate title="Lenio Quality">
                <EmptyState
                    icon={<ShieldCheck />}
                    title="Aún no hay nada para mostrarte"
                    description="Aquí verás los documentos de tu institución cuando alguno esté vigente y lo puedas abrir."
                />
            </ListPageTemplate>
        )
    }

    const items = SECTIONS.map((s) => ({ ...s, href: base + s.path, active: s.path === "" ? pathname === base || isDocument : pathname === base + s.path }))
    return (
        <div className="flex h-full min-h-0 flex-1 overflow-hidden">
            <ContextPanel title="Lenio Quality" className="w-64">
                {items.map((item) => (
                    <ContextPanelItem key={item.path} label={item.label} href={item.href} icon={item.icon} active={item.active} linkComponent={Link} />
                ))}
            </ContextPanel>
            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                {/* En pantallas pequeñas el panel se oculta: el menú pasa a una fila */}
                <nav aria-label="Lenio Quality" className="flex gap-1 overflow-x-auto border-b border-border px-4 py-2 lg:hidden">
                    {items.map((item) => (
                        <Link
                            key={item.path}
                            href={item.href}
                            aria-current={item.active ? "page" : undefined}
                            className={cn(
                                "rounded-lg px-3 py-1.5 text-sm whitespace-nowrap",
                                item.active ? "bg-accent font-medium text-accent-foreground" : "text-muted-foreground hover:bg-accent/60"
                            )}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
                {status.data?.status === "Paused" && (
                    <p role="status" className="border-b border-border bg-muted px-4 py-2 text-sm text-muted-foreground">
                        Lenio Quality está en pausa. Puedes consultar lo guardado, pero no cambiarlo.
                    </p>
                )}
                {children}
            </div>
        </div>
    )
}
