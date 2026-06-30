import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'
import { HelpCircle, Settings } from 'lucide-react'
import React from 'react'
import AdvertisingSpace from './advertising-space'
import { Avatar, AvatarFallback } from '@workspace/ui/components/avatar'
import { useAuthStore } from '@/store/auth-store'
import { useSidebarNavigation } from '@/hooks/workspace/sidebar/use-sidebar-navigation'
import AvatarOptions from './avatar-options'

const FooterSidebar = () => {
    const user = useAuthStore((s) => s.user)
    const { navigate } = useSidebarNavigation()
    return (
        <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => navigate("configuracion")}>
                        <Settings />
                        <span>Configuración</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => { }}>
                        <HelpCircle />
                        <span>Centro de ayuda</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <AdvertisingSpace />

                <div className="mt-2">
                    <AvatarOptions />
                </div>
            </SidebarMenu>
        </SidebarFooter>
    )
}

export default FooterSidebar