"use client"

import { useEffect, useState } from "react"
import { useQueries } from "@tanstack/react-query"
import { apiClient, isNotFoundError } from "@/lib/api"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LenioLabIcon } from "@/components/application/icons/lenio-lab-icon"
import { ArrowRight, Bot, ChevronDown, Clock, Plus, Star, Users, type LucideIcon } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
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
import { useFavorites } from "@/hooks/favorites/use-favorites"
import { favoriteToNode } from "@/lib/favorites/favorites-api"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useCreateBlankDocument } from "@/hooks/builderTemplate/use-create-blank-document"
import { useTemplateKinds } from "@/hooks/builderTemplate/use-template-kinds"
import { templateKindOf } from "@/lib/builderTemplate/template-kind"
import { useWorkspaceNav } from "./workspace-nav"

interface PanelSectionProps {
    icon?: LucideIcon
    /** Emoji en lugar de un ícono (por ejemplo, ⭐ en Favoritos). */
    emoji?: string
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
function PanelSection({ icon: Icon, emoji, label, open, onOpenChange, collapsible = true, meta, action, children }: PanelSectionProps) {
    if (!collapsible) {
        return (
            <div>
                <div className="flex h-9 items-center gap-2.5 px-2.5 text-sm text-muted-foreground">
                    {emoji ? (
                        <span className="flex size-4 shrink-0 items-center justify-center text-sm leading-none" aria-hidden="true">{emoji}</span>
                    ) : (
                        Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />
                    )}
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
                {emoji ? (
                        <span className="flex size-4 shrink-0 items-center justify-center text-sm leading-none" aria-hidden="true">{emoji}</span>
                    ) : (
                        Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />
                    )}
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
export function EmptyState({ icon: Icon, illustration, title, description, href }: EmptyStateProps) {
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
                illustration={
                    // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                    <img src="/iconos-lenio/agentesIaVacio.png" alt="" aria-hidden="true" width={56} height={56} className="size-14 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal" />
                }
                title="Aún no tienes agentes" description="Cuando crees uno, aparecerá aquí" />
        </PanelSection>
    )
}

/** Equipos del espacio. Empieza cerrado, haya o no equipos. */
export function WorkspaceTeams() {
    const { nanoId } = useWorkspaceNav()
    const { data, isLoading } = useTeams()
    const teams = data ?? []
    const [override, setOverride] = useState<boolean | null>(null)
    const open = override ?? false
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
                    illustration={
                        // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                        <img src="/iconos-lenio/teams.png" alt="" aria-hidden="true" width={56} height={56} className="size-14 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal" />
                    }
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

/** Lo último que abrió el usuario en este espacio. Empieza cerrado. */
export function WorkspaceRecents() {
    const pathname = usePathname()
    const { nanoId, wsId } = useWorkspaceNav()
    const { data } = useClases({})
    const push = useRecentItemsStore((s) => s.push)
    const recents = useRecentItemsStore((s) => (wsId ? s.byWorkspace[wsId] : undefined)) ?? NO_RECENTS
    const remove = useRecentItemsStore((s) => s.remove)
    const [open, setOpen] = useState(false)

    // Si una clase reciente ya no existe (la eliminaron), se quita de la lista.
    const checks = useQueries({
        queries: recents.map((item) => ({
            queryKey: ["recent-class-exists", item.id, nanoId],
            queryFn: async () => {
                await apiClient.get(`/classes/${item.id}`, { workspaceId: nanoId })
                return true
            },
            retry: false,
            staleTime: 5 * 60_000,
        })),
    })
    const missingIds = recents.filter((_, i) => isNotFoundError(checks[i]?.error)).map((item) => item.id).join(",")
    useEffect(() => {
        if (!wsId || !missingIds) return
        for (const id of missingIds.split(",")) remove(wsId, id)
    }, [missingIds, wsId, remove])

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
        <PanelSection icon={Clock} label="Recientes" open={open} onOpenChange={setOpen} meta={recents.length > 0 ? recents.length : undefined}>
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

/** Archivos y carpetas que abrió el usuario hace poco en el repositorio. Empieza cerrado. */
export function RepositoryRecents() {
    const { nanoId } = useWorkspaceNav()
    const [open, setOpen] = useState(false)
    const { data: recents = [], isLoading } = useRecentNodes()
    const openModal = useModalStore((s) => s.open)
    const markOpened = useMarkOpened()

    const rowClass = cn(
        "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-muted-foreground outline-none transition-colors",
        "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    )

    return (
        <PanelSection icon={Clock} label="Recientes" open={open} onOpenChange={setOpen} meta={recents.length > 0 ? recents.length : undefined}>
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
                    if (node.documentTemplateId) {
                        return (
                            <ContextPanelItem
                                key={node.id}
                                label={node.name}
                                href={`/w/${nanoId}/lab/${node.documentTemplateId}`}
                                leading={leading}
                                linkComponent={Link}
                            />
                        )
                    }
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

const LAB_ITEMS = 5

/** Acceso a Lenio Lab: un botón compacto que abre un menú con lo último editado (o con crear el primero). */
export function LenioLabSection() {
    const { nanoId } = useWorkspaceNav()
    const { data, isLoading } = useTemplates()
    const kinds = useTemplateKinds()
    const { create, isCreating } = useCreateBlankDocument()

    const docs = [...(data ?? [])].sort((a, b) => (b.modificadoEn ?? "").localeCompare(a.modificadoEn ?? "")).slice(0, LAB_ITEMS)

    return (
        <div className="mb-3">
            <DropdownMenu>
                <DropdownMenuTrigger
                    className={cn(
                        "group flex h-11 w-full items-center gap-2.5 rounded-lg border border-border bg-card px-2.5 text-left shadow-sm outline-none transition-colors",
                        "hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring"
                    )}
                >
                    <LenioLabIcon className="size-7 shrink-0" aria-hidden="true" />
                    <span className="flex min-w-0 flex-col leading-tight">
                        <span className="truncate text-sm font-semibold text-foreground">Lenio Lab</span>
                        <span className="truncate text-xs text-muted-foreground">Formatos, guías y talleres</span>
                    </span>
                    <ChevronDown className="ml-auto size-4 shrink-0 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" aria-hidden="true" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
                    {isLoading ? (
                        <div className="p-2">
                            <Skeleton className="h-6 w-full rounded-lg" />
                        </div>
                    ) : docs.length === 0 ? (
                        <>
                            <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">Aún no tienes documentos. Crea el primero:</DropdownMenuLabel>
                            {kinds.map((k) => (
                                <DropdownMenuItem key={k.value} disabled={isCreating} onSelect={() => create(k.value)}>
                                    <k.icon className={cn("size-4", k.accent.text)} aria-hidden="true" />
                                    {k.label}
                                </DropdownMenuItem>
                            ))}
                        </>
                    ) : (
                        docs.map((doc) => {
                            const kind = templateKindOf(doc.tipo)
                            return (
                                <DropdownMenuItem key={doc.id} asChild>
                                    <Link href={`/w/${nanoId}/lab/${doc.nanoId}`}>
                                        <kind.icon className={cn("size-4", kind.accent.text)} aria-hidden="true" />
                                        <span className="truncate">{doc.nombre}</span>
                                    </Link>
                                </DropdownMenuItem>
                            )
                        })
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                        <Link href={`/w/${nanoId}/lab`}>
                            <ArrowRight className="size-4" aria-hidden="true" />
                            Abrir Lenio Lab
                        </Link>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    )
}

const FAVORITES_COLLAPSED = 6

/** Lo que la persona marcó con la estrella: clases, archivos, carpetas y documentos de Lenio Lab. Colapsable, cerrado al inicio. */
export function FavoritesSection() {
    const { nanoId } = useWorkspaceNav()
    const pathname = usePathname()
    const { data: favorites = [], isLoading } = useFavorites()
    const openModal = useModalStore((s) => s.open)
    const [showAll, setShowAll] = useState(false)
    // Favoritos abre por defecto: es lo que más se usa a diario.
    const [open, setOpen] = useState(true)

    const rowClass = cn(
        "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-muted-foreground outline-none transition-colors",
        "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
    )
    const visible = showAll ? favorites : favorites.slice(0, FAVORITES_COLLAPSED)

    return (
        <PanelSection icon={Star} label="Favoritos" meta={favorites.length > 0 ? favorites.length : undefined} open={open} onOpenChange={setOpen}>
            {isLoading ? (
                <Skeleton className="h-8 w-full rounded-lg" />
            ) : favorites.length === 0 ? (
                <EmptyState
                    illustration={
                        // eslint-disable-next-line @next/next/no-img-element -- ilustración local de Lenio
                        <img src="/iconos-lenio/favs.png" alt="" aria-hidden="true" width={56} height={56} className="size-14 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal" />
                    }
                    title="Aún no tienes favoritos"
                    description="Marca con la estrella lo que uses más, desde su menú “⋯”."
                />
            ) : (
                <>
                    {visible.map((fav) => {
                        const id = fav.targetPublicId
                        const key = `${fav.type}:${id}`
                        if (fav.type === "class") {
                            const color = lenioPalette.find((c) => c.id === fav.color || c.hex === fav.color)
                            return (
                                <ContextPanelItem
                                    key={key}
                                    label={fav.name}
                                    href={`/w/${nanoId}/classes/${id}`}
                                    active={pathname.includes(`/classes/${id}`)}
                                    leading={
                                        <ColorTile hex={color?.hex ?? fav.color ?? undefined}>
                                            <WorkspaceIcon iconId={fav.icon ?? undefined} size={14} />
                                        </ColorTile>
                                    }
                                    linkComponent={Link}
                                />
                            )
                        }
                        if (fav.type === "repository-node" && fav.documentTemplateId) {
                            const kind = templateKindOf(fav.documentKind ?? "formato")
                            const docId = fav.documentTemplateId
                            return (
                                <ContextPanelItem
                                    key={key}
                                    label={fav.name}
                                    href={`/w/${nanoId}/lab/${docId}`}
                                    active={pathname.includes(`/lab/${docId}`)}
                                    leading={
                                        <span className="flex size-6 shrink-0 items-center justify-center" aria-hidden="true">
                                            <kind.icon className={cn("size-4", kind.accent.text)} />
                                        </span>
                                    }
                                    linkComponent={Link}
                                />
                            )
                        }
                        const node = favoriteToNode(fav)
                        const leading = (
                            <span className="flex size-6 shrink-0 items-center justify-center" aria-hidden="true">
                                <RepoIcon type={node.type} color={node.color} file={node} size={20} />
                            </span>
                        )
                        if (node.type === "folder") {
                            return <ContextPanelItem key={key} label={fav.name} href={`/w/${nanoId}/repository/${id}`} leading={leading} linkComponent={Link} />
                        }
                        return (
                            <button
                                key={key}
                                type="button"
                                className={rowClass}
                                onClick={() => {
                                    const isPdf = node.mimeType === "application/pdf" || node.name.toLowerCase().endsWith(".pdf")
                                    openModal(isPdf ? "preview-pdf" : "preview-file", {
                                        node,
                                        resourceId: id,
                                        resourceName: node.name,
                                        mimeType: node.mimeType || undefined,
                                    })
                                }}
                            >
                                {leading}
                                <span className="truncate">{fav.name}</span>
                            </button>
                        )
                    })}
                    {favorites.length > FAVORITES_COLLAPSED && (
                        <button type="button" className={rowClass} onClick={() => setShowAll((v) => !v)}>
                            <span className="truncate">{showAll ? "Ver menos" : `Ver todos (${favorites.length})`}</span>
                        </button>
                    )}
                </>
            )}
        </PanelSection>
    )
}

/** El `kind` de un documento en la API (en inglés) y su clase en el constructor. */
