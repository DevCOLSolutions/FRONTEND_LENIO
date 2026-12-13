"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useMe } from "@/hooks/auth/use-me"
import { useAuthStore } from "@/store/auth-store"
import { apiClient } from "@/lib/api"
import { Workspace } from "@/types/workspace"
import Image from "next/image"

interface GuestGuardProps {
    children: React.ReactNode
}

export function GuestGuard({ children }: GuestGuardProps) {
    const router = useRouter()
    const storedUser = useAuthStore((s) => s.user)
    const { data: user, isLoading, isSuccess } = useMe()

    useEffect(() => {
        const memoryUser = useAuthStore.getState().user

        // 1. Si el usuario en memoria no ha completado el onboarding, redirigir a /onboarding
        if (memoryUser && memoryUser.isOnboarded === false) {
            router.replace("/onboarding")
            return
        }

        // 2. Si el usuario en memoria ya está autenticado y onboarded
        if (memoryUser && memoryUser.isOnboarded) {
            const directWorkspace =
                memoryUser.primaryWorkspaceId ||
                user?.primaryWorkspaceId ||
                user?.lastActiveWorkspace

            if (directWorkspace) {
                router.replace(`/w/${directWorkspace}`)
                return
            }
        }

        // 3. Si /auth/me respondió exitosamente
        if (isSuccess && user) {
            if (user.isOnboarded === false) {
                router.replace("/onboarding")
                return
            }

            const directWorkspace =
                user.primaryWorkspaceId ||
                user.lastActiveWorkspace ||
                memoryUser?.primaryWorkspaceId

            if (directWorkspace) {
                router.replace(`/w/${directWorkspace}`)
                return
            }

            // Consultar /workspaces si no vino primaryWorkspaceId directo
            apiClient
                .get<Workspace[] | { data?: Workspace[]; workspaces?: Workspace[] }>("/workspaces")
                .then((res) => {
                    let list: Workspace[] = []
                    if (Array.isArray(res)) list = res
                    else if (res && Array.isArray(res.data)) list = res.data
                    else if (res && Array.isArray(res.workspaces)) list = res.workspaces

                    const firstWs = list[0]
                    const wsId = firstWs?.publicId || firstWs?.nanoId
                    if (wsId) {
                        router.replace(`/w/${wsId}`)
                    }
                })
                .catch(() => {
                    // Silencioso si falla
                })
        }
    }, [user, isSuccess, router])

    // Mientras se comprueba la sesión si hay usuario en memoria o está cargando /auth/me
    const isAuthenticating =
        (storedUser !== null) ||
        isLoading ||
        (isSuccess && user !== undefined)

    if (isAuthenticating) {
        return (
            <div className="flex min-h-svh w-full items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-3 animate-pulse">
                    <Image src="/LogoLenioSVG.svg" alt="Lenio" width={48} height={48} priority />
                    <div className="size-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                </div>
            </div>
        )
    }

    return <>{children}</>
}
