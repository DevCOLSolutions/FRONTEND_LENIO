"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useMe } from "@/hooks/auth/use-me"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const { data, isError } = useMe()
    const setUser = useAuthStore((s) => s.setUser)
    const setAll = useWorkspaceStore((s) => s.setAll)
    const setActive = useWorkspaceStore((s) => s.setActive)

    useEffect(() => {
        if (data) {
            setUser(data)
            setAll(data.workspaces)

            const active = data.workspaces.find(
                (w) => w.nanoId === data.lastActiveWorkspace
            ) ?? data.workspaces[0]

            if (active) setActive(active)
        }

        if (isError) router.replace("/auth")
    }, [data, isError])

    return <>{children}</>
}