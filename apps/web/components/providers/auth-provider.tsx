"use client"

import { useCallback, useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useQuery } from "@tanstack/react-query"
import { useMe } from "@/hooks/auth/use-me"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { Workspace } from "@/types/workspace"

function normalizeWorkspaces(
    res: Workspace[] | { data?: Workspace[]; workspaces?: Workspace[] } | undefined
): Workspace[] {
    let list: Workspace[] = []
    if (Array.isArray(res)) list = res
    else if (res && Array.isArray(res.data)) list = res.data
    else if (res && Array.isArray(res.workspaces)) list = res.workspaces

    return list.map((w) => ({
        ...w,
        nanoId: w.nanoId || w.publicId || "",
        publicId: w.publicId || w.nanoId || "",
        paletteId: w.paletteId || "default",
        iconId: w.iconId || "default",
    }))
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const pathname = usePathname()
    const { data: me, isError } = useMe()
    const setUser = useAuthStore((s) => s.setUser)
    const setAll = useWorkspaceStore((s) => s.setAll)
    const setActive = useWorkspaceStore((s) => s.setActive)

    const isOnboardingPage = pathname?.startsWith("/onboarding") ?? false

    // Consulta cacheada de workspaces (evita disparar GET /workspaces en cada cambio de pathname)
    const { data: fetchedWorkspaces } = useQuery<Workspace[]>({
        queryKey: queryKeys.workspaces.all(),
        queryFn: async () => {
            const res = await apiClient.get<Workspace[] | { data?: Workspace[]; workspaces?: Workspace[] }>("/workspaces")
            return normalizeWorkspaces(res)
        },
        enabled: !isOnboardingPage && !isError,
        staleTime: 1000 * 60 * 10, // 10 minutos
    })

    const syncActive = useCallback(
        (ws: Workspace) => {
            const current = useWorkspaceStore.getState().active
            const sameWorkspace =
                current &&
                ((ws.nanoId && current.nanoId === ws.nanoId) ||
                    (ws.publicId && current.publicId === ws.publicId) ||
                    (ws.id && current.id === ws.id))
            if (sameWorkspace) return
            setActive(ws)
        },
        [setActive]
    )

    // 1. Sincronizar usuario y redirecciones de onboarding/auth
    useEffect(() => {
        const storedUser = useAuthStore.getState().user

        if (!isOnboardingPage && storedUser && storedUser.isOnboarded === false) {
            router.replace("/onboarding")
            return
        }

        if (me) {
            if (!isOnboardingPage && me.isOnboarded === false) {
                router.replace("/onboarding")
                return
            }
            setUser(me)
        }

        if (isError && !isOnboardingPage) {
            router.replace("/auth")
        }
    }, [me, isError, isOnboardingPage, router, setUser])

    // 2. Sincronizar lista y workspace activo en memoria (sin disparar red al navegar)
    useEffect(() => {
        const list =
            fetchedWorkspaces && fetchedWorkspaces.length > 0
                ? fetchedWorkspaces
                : me?.workspaces && me.workspaces.length > 0
                  ? me.workspaces
                  : []

        if (list.length === 0) return

        setAll(list)

        const urlWs = pathname?.match(/\/w\/([^/]+)/)?.[1]
        const fallbackId = me?.lastActiveWorkspace || me?.primaryWorkspaceId
        const target =
            list.find((w) => w.nanoId === urlWs || w.publicId === urlWs || w.id === urlWs) ??
            list.find((w) => w.nanoId === fallbackId || w.publicId === fallbackId) ??
            list[0]

        if (target) {
            syncActive(target)
        }
    }, [fetchedWorkspaces, me, pathname, setAll, syncActive])

    return <>{children}</>
}
