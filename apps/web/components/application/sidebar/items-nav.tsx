import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'
import React from 'react'
import Link from 'next/link'
import {
    LayoutDashboard,
    CalendarDays,
    BookOpen,
    FolderOpen,
    MessageSquare,
    FileStack,
    Clock,
    Star,
    Users,
    Users2,
    Trash2,
} from "lucide-react"
import { cn } from '@workspace/ui/lib/utils'
import { useSidebarNavigation } from '@/hooks/workspace/sidebar/use-sidebar-navigation'

const navItems = [
    { label: "Inicio", icon: LayoutDashboard, path: "" },
    { label: "Calendar", icon: CalendarDays, path: "calendar" },
    { label: "Clases", icon: BookOpen, path: "classes" },
    { label: "Equipos", icon: Users2, path: "teams" },
    { label: "Repositorio", icon: FolderOpen, path: "repository" },
    { label: "Mensajes", icon: MessageSquare, path: "inbox" },
    { label: "Lenio Lab", icon: FileStack, path: "forms" },
]

const quickItems = [
    { label: "Recientes", icon: Clock, path: "repository/recent" },
    { label: "Favoritos", icon: Star, path: "repository/favs" },
    { label: "Compartidos", icon: Users, path: "repository/shared" },
    { label: "Papelera", icon: Trash2, path: "repository/trash" },
]

const ItemsNav = () => {
    const { nanoId, isActive } = useSidebarNavigation()

    const getHref = (path: string) => {
        if (!nanoId) return "#"
        if (path === "") return `/w/${nanoId}`
        return `/w/${nanoId}/${path}`
    }

    return (
        <>
            <SidebarGroup>
                <SidebarGroupLabel>Principal</SidebarGroupLabel>
                <SidebarMenu>
                    {navItems.map((item) => (
                        <SidebarMenuItem key={item.path}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive(item.path)}
                                className={cn(isActive(item.path) && "border ")}
                            >
                                <Link href={getHref(item.path)} prefetch={true}>
                                    <item.icon />
                                    <span>{item.label}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroup>

            {/* Accesos rápidos */}
            <SidebarGroup>
                <SidebarGroupLabel>Accesos rápidos</SidebarGroupLabel>
                <SidebarMenu>
                    {quickItems.map((item) => (
                        <SidebarMenuItem key={item.label}>
                            <SidebarMenuButton
                                asChild
                                isActive={isActive(item.path)}
                            >
                                <Link href={getHref(item.path)} prefetch={true}>
                                    <item.icon />
                                    <span>{item.label}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroup>
        </>
    )
}

export default ItemsNav