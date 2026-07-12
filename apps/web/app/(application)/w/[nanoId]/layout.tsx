"use client"

import { useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useWorkspace } from "@/hooks/workspace/use-workspace"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { SidebarProvider, SidebarTrigger } from "@workspace/ui/components/sidebar"
import { AppSidebar } from "@/components/application/sidebar/app-sidebar"
import Navbar from "@/components/application/navbar/navbar"


export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data, isError, isLoading } = useWorkspace(nanoId)
    const setActive = useWorkspaceStore((s) => s.setActive)

    useEffect(() => {
        if (data) setActive(data)
        if (isError) router.replace("/404")
    }, [data, isError])
    useEffect(() => {
        if (data) {
            document.title = `${data.name} | Lenio`
        }
    }, [data])

    if (isLoading) return null


    return (
        <TooltipProvider>
            <SidebarProvider className="h-screen overflow-hidden">
                <AppSidebar />
                <main className="flex-1 my-2 mr-2 shadow-lg rounded-xl bg-white border overflow-hidden flex flex-col">
                    <Navbar />
                    <div className="flex-1 min-h-0  overflow-hidden">
                        {children}
                    </div>
                </main>
            </SidebarProvider>
        </TooltipProvider>
    )
}