import React from 'react'
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'

const ItemsNavIA = () => {
    return (
        <SidebarGroup>
            <SidebarGroupLabel>Chats con IA</SidebarGroupLabel>
            <SidebarMenu className="group-data-[collapsible=icon]:hidden">
                <SidebarMenuItem>
                    <SidebarMenuButton className="text-muted-foreground">
                        <span>Chat del 28 de junio</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton className="text-muted-foreground">
                        <span>Planificación clase 7°</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarGroup>
    )
}

export default ItemsNavIA