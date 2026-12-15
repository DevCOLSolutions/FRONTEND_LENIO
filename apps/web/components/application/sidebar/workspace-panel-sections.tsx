"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowRight, Bot, ChevronDown, Clock, FileStack, Plus, Users, type LucideIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { LampIcon } from "@/components/application/icons/lamp-icon"
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from "@workspace/ui/components/collapsible"
import { ContextPanelItem } from "@workspace/ui/components/context-panel"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { useClases } from "@/hooks/classes/use-clases"
import { useTeams } from "@/hooks/teams/use-teams"
import { useRecentItemsStore, type RecentItem } from "@/store/recent-items-store"
import { RepoIcon } from "@/lib/repositorio-icons"
import { useModalStore } from "@/store/modal-store"
import { useMarkOpened, useRecentNodes } from "@/hooks/repository/use-sharing"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useCreateBlankDocument } from "@/hooks/builderTemplate/use-create-blank-document"
import { TEMPLATE_KINDS, templateKindOf } from "@/lib/builderTemplate/template-kind"
import { useWorkspaceNav } from "./workspace-nav"

interface PanelSectionProps {
    icon: LucideIcon
    label: string
    open: boolean
    onOpenChange: (open: boolean) => void
    /** Si es `false`, la sección está siempre abierta: sin flecha ni botón para cerrarla. */
    collapsible?: boolean
    /** Texto pequeño a la derecha del título (por ejemplo, cuántos hay). */
    meta?: React.ReactNode
    /** Botón "+" a la derecha del encabezado. */
    action?: { label: string; href?: string }
    children: React.ReactNode
}

/** Sección colapsable del panel, con el mismo encabezado que "Clases". */
function PanelSection({ icon: Icon, label, open, onOpenChange, collapsible = true, meta, action, children }: PanelSectionProps) {
    if (!collapsible) {
        return (
            <div>
                <div className="flex h-9 items-center gap-2.5 px-2.5 text-sm text-muted-foreground">
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{label}</span>
                    {meta != null && <span className="nav-label ml-auto text-xs">{meta}</span>}
                </div>
                <div className="mt-0.5 ml-4 flex flex-col gap-1 border-l border-border pl-2">{children}</div>
            </div>
        )
    }

    return (
        <Collapsible open={open} onOpenChange={onOpenChange}>
            <div className="flex items-center gap-1">
            <CollapsibleTrigger
                className={cn(
                    "group flex h-9 min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground outline-none transition-colors",
                    "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                )}
            >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{label}</span>
                {meta != null && <span className="nav-label ml-auto text-xs">{meta}</span>}
                <ChevronDown
                    className={cn(
                        "size-4 shrink-0 transition-transform group-data-[state=open]:rotate-180",
                        meta == null && "ml-auto"
                    )}
                    aria-hidden="true"
                />
            </CollapsibleTrigger>
            {action && (
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={action.label}
                    title={action.label}
                    className="shrink-0 text-muted-foreground"
                    asChild={Boolean(action.href)}
                >
                    {action.href ? (
                        <Link href={action.href}>
                            <Plus className="size-4" />
                        </Link>
                    ) : (
                        <Plus className="size-4" />
                    )}
                </Button>
            )}
            </div>
            <CollapsibleContent>
                <div className="mt-0.5 ml-4 flex flex-col gap-1 border-l border-border pl-2">{children}</div>
            </CollapsibleContent>
        </Collapsible>
    )
}

interface EmptyStateProps {
    icon?: LucideIcon
    /** Ilustración propia; reemplaza al ícono en cuadro. */
    illustration?: React.ReactNode
    title: string
    description: string
    href?: string
}

/** Estado vacío del panel: tarjeta punteada, con enlace si hay a dónde llevar al usuario. */
function EmptyState({ icon: Icon, illustration, title, description, href }: EmptyStateProps) {
    const content = (
        <>
            {illustration ?? (
                <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    {Icon && <Icon className="size-5" aria-hidden="true" />}
                </span>
            )}
            <span className="min-w-0">
                <span className="block text-sm font-medium text-foreground">{title}</span>
                <span className="nav-label block text-xs">{description}</span>
            </span>
        </>
    )
    const base = "mt-1 flex w-full items-center gap-3 rounded-lg border border-dashed border-border bg-card p-3 text-left"
    if (!href) return <div className={base}>{content}</div>
    return (
        <Link
            href={href}
            className={cn(
                base,
                "transition-colors hover:border-primary/50 hover:bg-primary/5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            )}
        >
            {content}
        </Link>
    )
}

function ColorTile({ hex, children }: { hex?: string | null; children: React.ReactNode }) {
    return (
        <span
            className="flex size-6 shrink-0 items-center justify-center rounded-md bg-primary text-white"
            style={hex ? { backgroundColor: hex } : undefined}
            aria-hidden="true"
        >
            {children}
        </span>
    )
}

/** Agentes del espacio. Aún no hay una fuente de datos de agentes, así que siempre muestra el estado vacío. */
export function WorkspaceAgents() {
    const [open, setOpen] = useState(false)
    return (
        <PanelSection
            icon={Bot}
            label="Agentes"
            open={open}
            onOpenChange={setOpen}
            action={{ label: "Crear agente" }}
        >
            <EmptyState
                illustration={<LampIcon className="size-9 shrink-0" />}
                title="Aún no tienes agentes" description="Cuando crees uno, aparecerá aquí" />
        </PanelSection>
    )
}

/** Equipos del espacio: cerrado si no hay ninguno, abierto si ya existen. */
export function WorkspaceTeams() {
    const { nanoId } = useWorkspaceNav()
    const { data, isLoading } = useTeams()
    const teams = data ?? []
    const [override, setOverride] = useState<boolean | null>(null)
    const open = override ?? teams.length > 0
    const teamsHref = nanoId ? `/w/${nanoId}/teams` : "#"

    return (
        <PanelSection
            icon={Users}
            label="Equipos"
            open={open}
            onOpenChange={setOverride}
            meta={teams.length > 0 ? teams.length : undefined}
            action={{ label: "Crear equipo", href: teamsHref }}
        >
            {isLoading ? (
                <Skeleton className="h-8 w-full rounded-lg" />
            ) : teams.length === 0 ? (
                <EmptyState
                    icon={Users}
                    title="Crea tu primer equipo"
                    description="Reúne a quienes trabajan contigo"
                    href={teamsHref}
                />
            ) : (
                <>
                    {teams.map((team) => (
                        <ContextPanelItem
                            key={team.publicId}
                            label={team.name}
                            href={teamsHref}
                            leading={
                                <ColorTile hex={team.color?.startsWith("#") ? team.color : undefined}>
                                    <Users className="size-3.5" />
                                </ColorTile>
                            }
                            linkComponent={Link}
                        />
                    ))}
                    <ContextPanelItem label="Ver todos los equipos" href={teamsHref} icon={ArrowRight} linkComponent={Link} />
                </>
            )}
        </PanelSection>
    )
}

const NO_RECENTS: RecentItem[] = []

/** Lo último que abrió el usuario en este espacio. Siempre abierto. */
export function WorkspaceRecents() {
    const pathname = usePathname()
    const { nanoId, wsId } = useWorkspaceNav()
    const { data } = useClases({})
    const push = useRecentItemsStore((s) => s.push)
    const recents = useRecentItemsStore((s) => (wsId ? s.byWorkspace[wsId] : undefined)) ?? NO_RECENTS

    // Registra la clase que se está viendo para mostrarla luego en "Recientes".
    useEffect(() => {
        if (!wsId || !nanoId) return
        const match = pathname.match(/\/classes\/([^/]+)/)
        if (!match) return
        const clase = (data?.items ?? []).find((c) => (c.nanoId || c.id) === match[1])
        if (!clase) return
        push(wsId, {
            id: match[1] as string,
            label: clase.nombre,
            href: `/w/${nanoId}/classes/${match[1]}`,
            paletteId: clase.paletteId,
            colorHex: clase.colorHex,
            iconId: clase.iconId,
        })
    }, [pathname, data, wsId, nanoId, push])

    return (
        <PanelSection icon={Clock} label="Recientes" open onOpenChange={() => {}} collapsible={false}>
            {recents.length === 0 ? (
                <p className="flex h-9 items-center px-2.5 text-sm text-muted-foreground">No hay nada reciente</p>
            ) : (
                recents.map((item) => {
                    const color = lenioPalette.find((c) => c.id === item.paletteId || c.hex === item.colorHex)
                    return (
                        <ContextPanelItem
                            key={item.id}
                            label={item.label}
                            href={item.href}
                            active={pathname.includes(`/classes/${item.id}`)}
                            leading={
                                <ColorTile hex={color?.hex ?? item.colorHex}>
                                    <WorkspaceIcon iconId={item.iconId} size={14} />
                                </ColorTile>
                            }
                            linkComponent={Link}
                        />
                    )
                })
            )}
        </PanelSection>
    )
}

/** Archivos y carpetas que abrió el usuario hace poco en el repositorio. Siempre abierto. */
export function RepositoryRecents() {
    const { nanoId } = useWorkspaceNav()
    const { data: recents = [], isLoading } = useRecentNodes()
    const openModal = useModalStore((s) => s.open)
    const markOpened = useMarkOpened()

    const rowClass = cn(
        "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-muted-foreground outline-none transition-colors",
        "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    )

    return (
        <PanelSection icon={Clock} label="Recientes" open onOpenChange={() => {}} collapsible={false}>
            {isLoading ? (
                <Skeleton className="h-8 w-full rounded-lg" />
            ) : recents.length === 0 ? (
                <p className="flex h-9 items-center px-2.5 text-sm text-muted-foreground">No hay nada reciente</p>
            ) : (
                recents.map((node) => {
                    const leading = (
                        <span className="flex size-6 shrink-0 items-center justify-center" aria-hidden="true">
                            <RepoIcon type={node.type} paletteId={node.paletteId} color={node.color} file={node} size={20} />
                        </span>
                    )
                    if (node.type === "folder") {
                        return (
                            <ContextPanelItem
                                key={node.id}
                                label={node.name}
                                href={`/w/${nanoId}/repository/${node.id}`}
                                leading={leading}
                                linkComponent={Link}
                            />
                        )
                    }
                    // Un archivo no tiene página propia: se abre su vista previa.
                    return (
                        <button
                            key={node.id}
                            type="button"
                            className={rowClass}
                            onClick={() => {
                                markOpened.mutate(node.id)
                                const isPdf = node.mimeType === "application/pdf" || node.name.toLowerCase().endsWith(".pdf")
                                openModal(isPdf ? "preview-pdf" : "preview-file", {
                                    node,
                                    resourceId: node.id,
                                    resourceName: node.name,
                                    mimeType: node.mimeType || undefined,
                                    sizeInBytes: node.sizeInBytes || node.size || undefined,
                                })
                            }}
                        >
                            {leading}
                            <span className="truncate">{node.name}</span>
                        </button>
                    )
                })
            )}
        </PanelSection>
    )
}

const LAB_ITEMS = 4

/** Lo último que se editó en Lenio Lab. Siempre abierto; sin documentos, invita a crear el primero. */
export function LenioLabSection() {
    const { nanoId } = useWorkspaceNav()
    const { data, isLoading } = useTemplates()
    const { create, isCreating } = useCreateBlankDocument()

    const docs = [...(data ?? [])].sort((a, b) => (b.modificadoEn ?? "").localeCompare(a.modificadoEn ?? "")).slice(0, LAB_ITEMS)

    return (
        <PanelSection icon={FileStack} label="Lenio Lab" open onOpenChange={() => {}} collapsible={false}>
            {isLoading ? (
                <Skeleton className="h-8 w-full rounded-lg" />
            ) : docs.length === 0 ? (
                <div className="space-y-2 px-2.5 py-1">
                    <p className="text-sm text-muted-foreground">Aún no tienes documentos. Crea el primero:</p>
                    <div className="flex flex-wrap gap-1.5">
                        {TEMPLATE_KINDS.map((k) => (
                            <button
                                key={k.value}
                                type="button"
                                disabled={isCreating}
                                onClick={() => create(k.value)}
                                className={cn(
                                    "inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50",
                                    k.badgeClass
                                )}
                            >
                                <k.icon className="size-3.5" aria-hidden="true" />
                                {k.label}
                            </button>
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    {docs.map((doc) => {
                        const kind = templateKindOf(doc.tipo)
                        return (
                            <ContextPanelItem
                                key={doc.id}
                                label={doc.nombre}
                                href={`/w/${nanoId}/forms/${doc.nanoId}`}
                                leading={
                                    <span className="flex size-6 shrink-0 items-center justify-center" aria-hidden="true">
                                        <kind.icon className={cn("size-4", kind.accent.text)} />
                                    </span>
                                }
                                linkComponent={Link}
                            />
                        )
                    })}
                    <ContextPanelItem label="Ver todos" href={`/w/${nanoId}/forms`} icon={ArrowRight} linkComponent={Link} />
                </>
            )}
        </PanelSection>
    )
}
