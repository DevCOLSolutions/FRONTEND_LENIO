import { lenioPalette } from '@/lib/palette'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@workspace/ui/components/dropdown-menu'
import { useSidebar } from '@workspace/ui/components/sidebar'
import { ChevronDown, Plus } from 'lucide-react'
import React from 'react'
import { Workspace } from '@/types/workspace'
import { useWorkspaceStore } from '@/store/workspace-store'
import { WorkspaceIcon } from '../workspace/workspace-icons'
import { useRouter } from 'next/navigation'



function WorkspaceSelect({ workspaces, }: {
    workspaces: Workspace[]
}) {
    const { isMobile } = useSidebar()
    const router = useRouter()

    const activeWorkspaceUser = useWorkspaceStore((s) => s.active)
    const setActive = useWorkspaceStore((s) => s.setActive)

    if (!activeWorkspaceUser) {
        return (
            <div className="flex w-40 gap-2 items-center rounded-lg px-2 py-1.5 bg-muted animate-pulse h-8" />
        )
    }

    const color = lenioPalette.find(c => c.id === activeWorkspaceUser.paletteId)

    const personal = workspaces.filter(w => w.type === "personal")
    const collaborative = workspaces.filter(w => w.type === "collaborative")
    const institutional = workspaces.filter(w => w.type === "institutional")

    const renderGroup = (items: Workspace[], label: string, showSeparatorAfter: boolean) => {
        if (items.length === 0) return null
        return (
            <>
                <DropdownMenuLabel

                    className="text-xs text-muted-foreground">{label}</DropdownMenuLabel>
                {items.map((workspace) => {
                    const isActive = workspace.nanoId === activeWorkspaceUser.nanoId
                    const itemColor = lenioPalette.find(c => c.id === workspace.paletteId)
                    return (
                        <DropdownMenuItem
                            key={workspace.nanoId}
                            onClick={() => { setActive(workspace); router.push(`/w/${workspace.nanoId}`) }}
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
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <div
                    style={{ backgroundColor: `${color?.hex}`, color: `${color?.text}` }}
                    className="flex cursor-pointer w-50 gap-2 items-center rounded-lg px-2 py-1.5">

                    <div className="flex size-4 items-center justify-center shrink-0">
                        <WorkspaceIcon iconId={activeWorkspaceUser.iconId} size={16} />
                    </div>
                    <div className="grid flex-1 text-left text-sm leading-tight gap-1">

                        <span className="truncate font-medium">{activeWorkspaceUser.name}</span>
                    </div>
                    <ChevronDown className="ml-auto" size={16} />
                </div>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg"
                align="start"
                side={isMobile ? "bottom" : "right"}
                sideOffset={4}
            >
                {renderGroup(personal, "Personal", collaborative.length > 0 || institutional.length > 0)}
                {renderGroup(collaborative, "Espacios colaborativos", institutional.length > 0)}
                {renderGroup(institutional, "Espacios institucionales", false)}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="cursor-pointer "
                >
                    <div className="flex size-6 items-center justify-center">
                        <Plus className="size-4 " />
                    </div>
                    <span className=''>Nuevo espacio de trabajo</span>


                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default WorkspaceSelect