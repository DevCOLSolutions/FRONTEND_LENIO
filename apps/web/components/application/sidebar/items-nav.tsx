import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'
import React from 'react'
import {
    LayoutDashboard,
    CalendarDays,
    BookOpen,
    FolderOpen,
    MessageSquare,
    FileStack,
    Clock,
    Star,
    StickyNote,
} from "lucide-react"
import { cn } from '@workspace/ui/lib/utils'
import { useSidebarNavigation } from '@/hooks/workspace/sidebar/use-sidebar-navigation'

const navItems = [
    { label: "Inicio", icon: LayoutDashboard, path: "" },
    { label: "Agenda", icon: CalendarDays, path: "agenda" },
    { label: "Clases", icon: BookOpen, path: "classes" },
    { label: "Repositorio", icon: FolderOpen, path: "repository" },
    { label: "Mensajes", icon: MessageSquare, path: "mensajes" },
    { label: "Formatos ", icon: FileStack, path: "constructor" },
]

const quickItems = [
    { label: "Notas", icon: StickyNote, path: "repositorio?tipo=nota" },
    { label: "Recientes", icon: Clock, path: "repositorio?vista=recientes" },
    { label: "Favoritos", icon: Star, path: "repositorio?vista=favoritos" },
]

const ItemsNav = () => {
    const { navigate, isActive } = useSidebarNavigation()
    return (
        <>
            <SidebarGroup>
                <SidebarGroupLabel>Principal</SidebarGroupLabel>
                <SidebarMenu>
                    {navItems.map((item) => (
                        <SidebarMenuItem key={item.path}>
                            <SidebarMenuButton
                                onClick={() => navigate(item.path)}
                                isActive={isActive(item.path)}
                                className={cn(isActive(item.path) && "border ")}
                            >
                                <item.icon />
                                <span>{item.label}</span>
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
                                onClick={() => navigate(item.path)}
                                isActive={isActive(item.path)}
                            >
                                <item.icon />
                                <span>{item.label}</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    ))}
                </SidebarMenu>
            </SidebarGroup>
        </>
    )
}

export default ItemsNav