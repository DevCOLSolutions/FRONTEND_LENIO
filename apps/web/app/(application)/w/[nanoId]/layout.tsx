"use client"

import { Suspense, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAcademicYearStore } from "@/store/academic-year-store"
import { useWorkspace } from "@/hooks/workspace/use-workspace"
import { useContextPanelStore } from "@/store/context-panel-store"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { SidebarProvider } from "@workspace/ui/components/sidebar"
import { AppShell } from "@workspace/ui/components/app-shell"
import { WorkspaceRail } from "@/components/application/sidebar/workspace-rail"
import { WorkspacePanel } from "@/components/application/sidebar/workspace-panel"
import Navbar from "@/components/application/navbar/navbar"
import { NavigationLoader } from "@/components/application/navigation-loader"
import { FloatingAssistant } from "@/components/application/assistant/floating-assistant"
import { WorkspaceEntryGate } from "@/components/application/workspace/workspace-entry-gate"
import { InactiveWorkspaceScreen } from "@/components/application/workspace/inactive-workspace-screen"
import { inactiveStatusOf } from "@/lib/workspace-status"
import { ProtectAccountGate, useProtectionGate } from "@/components/application/account/protect-account-gate"

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data } = useWorkspace(nanoId)
    const active = useWorkspaceStore((s) => s.active)
    const setActive = useWorkspaceStore((s) => s.setActive)
    const all = useWorkspaceStore((s) => s.all)
    const router = useRouter()
    const viewed = data ?? (active?.nanoId === nanoId ? active : undefined)
    const protection = useProtectionGate(viewed?.type === "Institutional")

    useEffect(() => {
        useContextPanelStore.persist.rehydrate()
    }, [])

    useEffect(() => {
        useAcademicYearStore.getState().reset()
    }, [nanoId])

    useEffect(() => {
        if (data) setActive(data)
    }, [data, setActive])

    useEffect(() => {
        const wsName = data?.name || active?.name
        if (wsName) {
            document.title = `${wsName} | Lenio`
        }
    }, [data, active])

    if (protection.checking) return <div className="min-h-svh bg-muted/30" />
    if (protection.required) {
        const personal = all.find((w) => w.type === "Personal")
        return (
            <div className="flex min-h-svh items-center bg-muted/30">
                <ProtectAccountGate
                    gate={protection}
                    onLeave={personal ? () => router.replace(`/w/${personal.nanoId}`) : undefined}
                    leaveLabel="Ir a mi espacio personal"
                />
            </div>
        )
    }

    // Un espacio suspendido o archivado no deja trabajar (el servidor responde 403): solo se ofrece reactivarlo.
    const currentWorkspace = data ?? (active?.nanoId === nanoId ? active : undefined)
    const inactiveStatus = inactiveStatusOf(currentWorkspace)
    if (currentWorkspace && inactiveStatus) {
        return <InactiveWorkspaceScreen workspace={currentWorkspace} status={inactiveStatus} />
    }

    return (
        <TooltipProvider>
            <SidebarProvider className="h-svh min-h-0 overflow-hidden">
                <AppShell
                    className="h-full w-full"
                    navbar={
                        <Suspense fallback={<div className="h-14 w-full" />}>
                            <Navbar />
                        </Suspense>
                    }
                    rail={<WorkspaceRail />}
                    panel={<WorkspacePanel />}
                    aside={<FloatingAssistant />}
                >
                    {children}
                    <NavigationLoader />
                    <WorkspaceEntryGate />
                </AppShell>
            </SidebarProvider>
        </TooltipProvider>
    )
}
