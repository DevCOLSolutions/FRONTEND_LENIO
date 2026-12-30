import { Skeleton } from '@workspace/ui/components/skeleton'
import { useSidebar } from '@workspace/ui/components/sidebar'
import React, { useState } from 'react'
import { Workspace } from '@/types/workspace'
import { useWorkspaceStore } from '@/store/workspace-store'
import { useClaseStore } from '@/store/class-store'
import { useAuthStore } from '@/store/auth-store'
import { useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { apiClient } from '@/lib/api'
import { CreateWorkspaceModal } from '../workspace/create-workspace-modal'
import { WorkspaceSelectView, type WorkspaceCreateType } from './workspace-select-view'
import { useSubscription } from '@/hooks/billing/use-billing'
import { workspaceCreationOptions } from '@/lib/workspace-creation'

function WorkspaceSelect({ workspaces, variant = "full", side }: {
    workspaces: Workspace[]
    /** `icon` es solo la caja de color (barra superior); `full` ocupa todo el ancho con el nombre (panel lateral). */
    variant?: "icon" | "full"
    /** Lado por el que se abre el menú; por defecto depende de `variant`. */
    side?: "top" | "right" | "bottom" | "left"
}) {
    const { isMobile } = useSidebar()
    const router = useRouter()
    const pathname = usePathname()
    const queryClient = useQueryClient()

    const activeWorkspaceUser = useWorkspaceStore((s) => s.active)
    const setActive = useWorkspaceStore((s) => s.setActive)

    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [modalInitialType, setModalInitialType] = useState<WorkspaceCreateType | null>(null)
    const { data: subscription } = useSubscription()

    const handleOpenCreateModal = (type: WorkspaceCreateType) => {
        setModalInitialType(type)
        setIsCreateModalOpen(true)
    }

    if (!activeWorkspaceUser) {
        // Misma altura que el selector real para que la página no salte al cargar.
        return variant === "full" ? (
            <div className="flex h-11 w-full items-center gap-3 rounded-lg border border-border bg-card p-1.5">
                <Skeleton className="size-8 shrink-0 rounded-lg" />
                <Skeleton className="h-4 flex-1 rounded" />
            </div>
        ) : (
            <Skeleton className="size-8 rounded-lg" />
        )
    }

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
            "lab",
            "settings",
            ...(isTargetInstitutional ? ["academic", "my-schedule"] : []),
        ]

        const targetPath = section && validSections.includes(section)
            ? `/w/${targetId}/${section}`
            : `/w/${targetId}`

        router.push(targetPath)
    }

    return (
        <>
            <WorkspaceSelectView
                workspaces={workspaces}
                active={activeWorkspaceUser}
                creation={workspaceCreationOptions(workspaces, subscription?.limits.maxPersonalWorkspaces)}
                variant={variant}
                side={isMobile ? "bottom" : side}
                onSelect={handleSelectWorkspace}
                onCreate={handleOpenCreateModal}
                onSettings={() => router.push(`/w/${activeWorkspaceUser.nanoId || activeWorkspaceUser.publicId || activeWorkspaceUser.slug}/settings`)}
            />
            <CreateWorkspaceModal
                open={isCreateModalOpen}
                onOpenChange={setIsCreateModalOpen}
                initialType={modalInitialType}
            />
        </>
    )
}

export default WorkspaceSelect
