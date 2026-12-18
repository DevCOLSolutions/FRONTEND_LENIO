import Image from "next/image"
import { Check, ChevronDown, Plus, Settings } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { Badge } from "@workspace/ui/components/badge"
import { BrandGlow } from "@workspace/ui/components/brand-glow"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { lenioPalette } from "@/lib/palette"
import { WORKSPACE_KIND_LABEL, workspaceKindOf, type WorkspaceKind } from "@/lib/workspace-kind"
import { INSTITUTIONAL_TRIAL_DAYS, INSTITUTIONAL_TRIAL_SEATS, type WorkspaceCreationOptions } from "@/lib/workspace-creation"
import type { Workspace } from "@/types/workspace"
import { WorkspaceAvatar } from "../workspace/workspace-avatar"

const GROUPS: { kind: WorkspaceKind; label: string }[] = [
    { kind: "personal", label: "Principal" },
    { kind: "collaborative", label: "Espacios colaborativos" },
    { kind: "institutional", label: "Espacios institucionales" },
]

// Al pasar el mouse por una fila se pinta de gris suave y se respeta el color de cada texto e icono
// (la regla base del menú los fuerza a `accent-foreground`, que sobre el fondo de acento no se ve).
const ROW_HOVER = "focus:bg-muted focus:text-foreground not-data-[variant=destructive]:focus:**:text-foreground"

// El submenú nace en «Nuevo espacio», que ocupa la mitad del pie. Para que abra junto al menú y no encima de «Ajustes»
// se corre lo que mide la otra mitad (el menú es w-80 con p-2: cada botón 148 px) más los espacios entre ellos.
const CREATE_SUBMENU_OFFSET = 148 + 8 + 8 + 8

export type WorkspaceCreateType = "Personal" | "Institutional"

export interface WorkspaceSelectViewProps {
    workspaces: Workspace[]
    active: Workspace
    creation: WorkspaceCreationOptions
    /** `icon` es solo la caja de color (barra superior); `full` añade el nombre (panel lateral). */
    variant?: "icon" | "full"
    side?: "top" | "right" | "bottom" | "left"
    open?: boolean
    onOpenChange?: (open: boolean) => void
    /** Abre ya el submenú de «Nuevo espacio» (solo para la vista previa). */
    createOpen?: boolean
    onSelect: (workspace: Workspace) => void
    onCreate: (type: WorkspaceCreateType) => void
    onSettings: () => void
}

const idOf = (w: Workspace) => w.nanoId || w.publicId || w.slug

/** Menú para cambiar de espacio de trabajo. Cada espacio se ve con su color y el principal (personal) lleva una casita. */
export function WorkspaceSelectView({ workspaces, active, creation, variant = "full", side, open, onOpenChange, createOpen, onSelect, onCreate, onSettings }: WorkspaceSelectViewProps) {
    const activeId = idOf(active)
    const { personal, institutional } = creation
    const personalLeft = personal.max === null ? null : Math.max(personal.max - personal.used, 0)

    return (
        <DropdownMenu open={open} onOpenChange={onOpenChange}>
            {variant === "icon" ? (
                <Tooltip open={open ? false : undefined}>
                    <TooltipTrigger asChild>
                        <DropdownMenuTrigger asChild>
                            <button
                                type="button"
                                aria-label={`Espacio de trabajo: ${active.name}. Cambiar de espacio`}
                                className="cursor-pointer rounded-lg outline-none select-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                <WorkspaceAvatar workspace={active} size="sm" />
                            </button>
                        </DropdownMenuTrigger>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">{active.name}</TooltipContent>
                </Tooltip>
            ) : (
                <DropdownMenuTrigger asChild>
                    <button
                        type="button"
                        className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-1.5 text-left transition-colors select-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring outline-none"
                    >
                        <WorkspaceAvatar workspace={active} size="sm" />
                        <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{active.name}</span>
                        <ChevronDown className="mr-1 size-4 shrink-0 text-muted-foreground" />
                    </button>
                </DropdownMenuTrigger>
            )}

            <DropdownMenuContent className="w-80 p-2" align="start" side={side ?? (variant === "icon" ? "bottom" : "top")} sideOffset={8}>
                {GROUPS.map(({ kind, label }) => {
                    const items = workspaces.filter((w) => workspaceKindOf(w.type) === kind)
                    if (items.length === 0) return null
                    return (
                        <div key={kind} className="pb-1">
                            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">{label}</DropdownMenuLabel>
                            {items.map((workspace) => {
                                const isActive = idOf(workspace) === activeId
                                const color = lenioPalette.find((c) => c.id === workspace.paletteId)
                                return (
                                    <DropdownMenuItem
                                        key={idOf(workspace)}
                                        onClick={() => onSelect(workspace)}
                                        className={cn("cursor-pointer gap-3 rounded-lg p-2", ROW_HOVER)}
                                        style={isActive && color ? { backgroundColor: `${color.hex}24`, boxShadow: `inset 0 0 0 1px ${color.hex}66` } : undefined}
                                    >
                                        <WorkspaceAvatar workspace={workspace} size="md" />
                                        <span className="min-w-0 flex-1">
                                            <span className="flex items-center gap-2">
                                                <span className="truncate text-sm font-medium text-foreground">{workspace.name}</span>
                                                {kind === "personal" && <Badge variant="secondary">Principal</Badge>}
                                            </span>
                                            <span className="block truncate text-xs text-muted-foreground">{WORKSPACE_KIND_LABEL[kind]}</span>
                                        </span>
                                        {isActive && <Check className="size-4 shrink-0" aria-label="Espacio actual" />}
                                    </DropdownMenuItem>
                                )
                            })}
                        </div>
                    )
                })}

                <DropdownMenuSeparator />
                <div className="grid grid-cols-2 gap-2">
                    <DropdownMenuSub open={createOpen}>
                        <DropdownMenuSubTrigger className={cn("h-10 justify-center rounded-lg border border-border px-2 [&>svg:last-child]:hidden data-open:bg-muted data-open:text-foreground", ROW_HOVER)}>
                            <span className="flex items-center gap-2 text-sm text-foreground">
                                <Plus className="size-4 shrink-0" />
                                Nuevo espacio
                            </span>
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent className="w-[26rem] space-y-2 p-2" sideOffset={CREATE_SUBMENU_OFFSET}>
                            <DropdownMenuLabel className="px-2 py-1.5 text-xs font-medium text-muted-foreground">¿Qué espacio quieres crear?</DropdownMenuLabel>

                            <DropdownMenuItem
                                disabled={!personal.allowed}
                                onClick={() => onCreate("Personal")}
                                className={cn("cursor-pointer items-center gap-3 rounded-lg border border-border p-3 data-disabled:opacity-100", ROW_HOVER)}
                            >
                                <Image src="/iconos-lenio/wpersonal.png" alt="" width={96} height={96} className={cn("size-24 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal", !personal.allowed && "opacity-40 grayscale")} />
                                <span className="min-w-0 flex-1 space-y-1">
                                    <span className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-foreground">Espacio personal</span>
                                        <Badge variant={personal.allowed ? "secondary" : "outline"}>{personal.allowed ? "Disponible" : "Límite del plan"}</Badge>
                                    </span>
                                    <span className="block text-xs text-muted-foreground">Tus clases, planeadores y recursos, solo para ti.</span>
                                    <span className="block text-xs font-medium text-foreground">
                                        {personal.max === null
                                            ? "Según tu plan"
                                            : personal.allowed
                                              ? `Tu plan permite ${personal.max}: te ${personalLeft === 1 ? "queda 1" : `quedan ${personalLeft}`} por crear`
                                              : `Tu plan permite ${personal.max} y ya los usaste. Mejora tu plan para crear más`}
                                    </span>
                                </span>
                            </DropdownMenuItem>

                            <DropdownMenuItem
                                disabled={!institutional.allowed}
                                onClick={() => onCreate("Institutional")}
                                className={cn("relative isolate cursor-pointer items-center gap-3 overflow-hidden rounded-lg border border-border p-3 data-disabled:opacity-100", ROW_HOVER)}
                            >
                                <BrandGlow className="h-full [mask-image:linear-gradient(to_bottom,black,transparent_55%)]" />
                                <Image src="/iconos-lenio/winstitucional.png" alt="" width={96} height={96} className={cn("size-24 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal", !institutional.allowed && "opacity-40 grayscale")} />
                                <span className="min-w-0 flex-1 space-y-1">
                                    <span className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-foreground">Espacio institucional</span>
                                        <Badge variant={institutional.allowed ? "secondary" : "outline"}>{institutional.allowed ? `${INSTITUTIONAL_TRIAL_DAYS} días gratis` : "En prueba"}</Badge>
                                    </span>
                                    <span className="block text-xs text-muted-foreground">El espacio de tu colegio: invitas a tus colegas y trabajan juntos.</span>
                                    <span className="block text-xs font-medium text-foreground">
                                        {institutional.allowed
                                            ? `${INSTITUTIONAL_TRIAL_DAYS} días de prueba · ${INSTITUTIONAL_TRIAL_SEATS} plazas`
                                            : "Ya tienes una prueba institucional activa"}
                                    </span>
                                </span>
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    <DropdownMenuItem onClick={onSettings} className={cn("h-10 cursor-pointer justify-center gap-2 rounded-lg border border-border px-2", ROW_HOVER)}>
                        <Settings className="size-4 shrink-0" />
                        <span className="text-sm text-foreground">Ajustes</span>
                    </DropdownMenuItem>
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
