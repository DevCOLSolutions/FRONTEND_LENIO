import { lenioPalette } from '@/lib/palette'
import { cn } from '@workspace/ui/lib/utils'
import { Skeleton } from '@workspace/ui/components/skeleton'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu'
import { useSidebar } from '@workspace/ui/components/sidebar'
import { ChevronDown, Plus, Building2, Settings } from 'lucide-react'
import React, { useState } from 'react'
import { Workspace } from '@/types/workspace'
import { useWorkspaceStore } from '@/store/workspace-store'
import { useClaseStore } from '@/store/class-store'
import { useAuthStore } from '@/store/auth-store'
import { useQueryClient } from '@tanstack/react-query'
import { WorkspaceIcon } from '../workspace/workspace-icons'
import { usePathname, useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { CreateWorkspaceModal } from '../workspace/create-workspace-modal'

function WorkspaceSelect({ workspaces, fullWidth = false, side }: {
    workspaces: Workspace[]
    /** Ocupa todo el ancho disponible y abre el menú hacia arriba (para el pie de un panel). */
    fullWidth?: boolean
    /** Lado por el que se abre el menú; por defecto depende de `fullWidth`. */
    side?: "top" | "right" | "bottom" | "left"
}) {
    const { isMobile } = useSidebar()
    const router = useRouter()
    const pathname = usePathname()
    const queryClient = useQueryClient()

    const activeWorkspaceUser = useWorkspaceStore((s) => s.active)
    const setActive = useWorkspaceStore((s) => s.setActive)

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [modalInitialType, setModalInitialType] = useState<"Institutional" | "Personal" | null>(null)

    const handleOpenCreateModal = (type: "Institutional" | "Personal" | null) => {
        setModalInitialType(type)
        setIsCreateModalOpen(true)
    }

    if (!activeWorkspaceUser) {
        // Misma altura que el selector real para que la página no salte al cargar.
        return fullWidth ? (
            <div className="flex h-11 w-full items-center gap-3 rounded-lg border border-border bg-card p-1.5">
                <Skeleton className="size-7.5 shrink-0 rounded-lg" />
                <Skeleton className="h-4 flex-1 rounded" />
            </div>
        ) : (
            <Skeleton className="h-8 w-40 rounded-lg" />
        )
    }

    const personal = workspaces.filter(w => (w.type ?? "").toLowerCase() === "personal")
    const collaborative = workspaces.filter(w => (w.type ?? "").toLowerCase() === "collaborative")
    const institutional = workspaces.filter(w => (w.type ?? "").toLowerCase() === "institutional")

    const handleSelectWorkspace = (workspace: Workspace) => {
        const targetId = workspace.nanoId || workspace.publicId || workspace.slug
        const currentId = activeWorkspaceUser?.nanoId || activeWorkspaceUser?.publicId || activeWorkspaceUser?.slug
        if (!targetId || targetId === currentId) return

        // 1. Normalizar y actualizar workspace activo en el store global
        const normalizedWs: Workspace = {
            ...workspace,
            nanoId: workspace.nanoId || workspace.publicId || targetId,
            publicId: workspace.publicId || workspace.nanoId || targetId,
        }
        setActive(normalizedWs)

        // 2. Limpiar selecciones efímeras de módulos secundarios
        useClaseStore.getState().setActive(null)

        // 3. Persistir lastActiveWorkspace en el backend
        apiClient.post("/auth/active-workspace", { nanoId: targetId }).catch(() => {})

        // 4. Actualizar auth-store si aplica
        const user = useAuthStore.getState().user
        if (user) {
            useAuthStore.getState().setUser({
                ...user,
                primaryWorkspaceId: targetId,
            })
        }

        // 5. Invalidar cache de consultas para que todas las vistas y el sidebar recarguen con el nuevo ID
        queryClient.invalidateQueries()

        // 6. Determinar la nueva ruta manteniendo la sección principal si aplica
        const segments = pathname.split("/").filter(Boolean)
        const section = segments[2]
        const wsTypeStr = String(workspace.type ?? "").toLowerCase()
        const isTargetInstitutional = wsTypeStr === "institutional" || wsTypeStr === "2" || (workspace.type as unknown) === 2
        const validSections = [
            "calendar",
            "classes",
            "teams",
            "repository",
            "inbox",
            "forms",
            "settings",
            ...(isTargetInstitutional ? ["academic"] : []),
        ]

        const targetPath = section && validSections.includes(section)
            ? `/w/${targetId}/${section}`
            : `/w/${targetId}`

        router.push(targetPath)
    }

    const renderGroup = (items: Workspace[], label: string, showSeparatorAfter: boolean) => {
        if (items.length === 0) return null
        return (
            <>
                <DropdownMenuLabel className="text-muted-foreground">{label}</DropdownMenuLabel>
                {items.map((workspace) => {
                    const itemTargetId = workspace.nanoId || workspace.publicId || workspace.slug
                    const currentActiveId = activeWorkspaceUser.nanoId || activeWorkspaceUser.publicId || activeWorkspaceUser.slug
                    const isActive = itemTargetId === currentActiveId
                    const itemColor = lenioPalette.find(c => c.id === workspace.paletteId)
                    return (
                        <DropdownMenuItem
                            key={itemTargetId}
                            onClick={() => handleSelectWorkspace(workspace)}
                            className="gap-1 py-0.5 cursor-pointer focus:opacity-90"
                            style={{
                                backgroundColor: isActive ? itemColor?.hex : undefined,
                                color: isActive ? itemColor?.text : undefined,
                            }}
                        >
                            <div className="flex size-6 items-center justify-center">
                                <WorkspaceIcon iconId={workspace.iconId} size={14} />
                            </div>
                            <span className="flex-1">{workspace.name}</span>
                        </DropdownMenuItem>
                    )
                })}
                {showSeparatorAfter && <DropdownMenuSeparator />}
            </>
        )
    }

    const activeColor = lenioPalette.find((c) => c.id === activeWorkspaceUser.paletteId)

    return (
        <div className={cn("flex items-center gap-2", fullWidth && "min-w-0 flex-1")}>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    {fullWidth ? (
                        <button
                            type="button"
                            className="flex w-full min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-1.5 text-left transition-colors select-none hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                        >
                            <div
                                className="flex size-7.5 shrink-0 items-center justify-center rounded-lg bg-muted"
                                style={{
                                    backgroundColor: activeColor?.hex,
                                    color: activeColor?.text,
                                }}
                            >
                                <WorkspaceIcon iconId={activeWorkspaceUser.iconId} size={16} />
                            </div>
                            <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                                {activeWorkspaceUser.name}
                            </span>
                            <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
                        </button>
                    ) : (
                        <div className="border bg-muted-foreground/5 px-1 py-0.5 rounded-lg flex cursor-pointer gap-2 items-center transition-all select-none">
                            <div className="flex size-5 items-center justify-center shrink-0 rounded-md">
                                <WorkspaceIcon iconId={activeWorkspaceUser.iconId} size={15} />
                            </div>
                            <div className="grid flex-1 text-left text-sm leading-tight gap-1 min-w-0">
                                <span className="truncate text-foreground">{activeWorkspaceUser.name}</span>
                            </div>
                            <ChevronDown className="ml-auto text-muted-foreground size-4 shrink-0" />
                        </div>
                    )}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    className="w-(--radix-dropdown-menu-trigger-width) min-w-56"
                    align="start"
                    side={isMobile ? "bottom" : (side ?? (fullWidth ? "top" : "right"))}
                    sideOffset={4}
                >
                    {renderGroup(personal, "Personal", collaborative.length > 0 || institutional.length > 0)}
                    {renderGroup(collaborative, "Espacios colaborativos", institutional.length > 0)}
                    {renderGroup(institutional, "Espacios institucionales", false)}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={() => handleOpenCreateModal("Institutional")}
                        className="cursor-pointer gap-2 py-1.5 focus:bg-primary/10 focus:text-primary"
                    >
                        <div className="flex size-6 items-center justify-center text-primary">
                            <Building2 className="size-4" />
                        </div>
                        <div className="flex flex-col flex-1">
                            <span className="font-medium text-xs">Crear espacio institucional</span>
                            <span className="text-[10px] text-muted-foreground">15 días de prueba · 5 asientos</span>
                        </div>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                        onClick={() => handleOpenCreateModal(null)}
                        className="cursor-pointer gap-2 py-1.5"
                    >
                        <div className="flex size-6 items-center justify-center">
                            <Plus className="size-4" />
                        </div>
                        <span className="text-xs">Nuevo espacio de trabajo</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                        onClick={() => router.push(`/w/${activeWorkspaceUser.nanoId || activeWorkspaceUser.publicId || activeWorkspaceUser.slug}/settings`)}
                        className="cursor-pointer gap-2 py-1.5"
                    >
                        <div className="flex size-6 items-center justify-center">
                            <Settings className="size-4" />
                        </div>
                        <span className="text-xs">Ajustes del espacio</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* {isInstitutional && (
                <div
                    title={`Espacio Institucional${activeWorkspaceUser.trialDaysRemaining != null ? ` · Período de prueba (${activeWorkspaceUser.trialDaysRemaining} días restantes)` : ''}`}
                    className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium bg-primary/10 text-primary border border-primary/20 select-none shadow-2xs shrink-0"
                >
                    <Building2 className="size-3.5 shrink-0" />

                </div>
            )} */}

            <CreateWorkspaceModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                initialType={modalInitialType}
            />
        </div>
    )
}

export default WorkspaceSelect