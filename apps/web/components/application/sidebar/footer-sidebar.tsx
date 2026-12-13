import { SidebarFooter, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'
import { HelpCircle, Settings } from 'lucide-react'
import React from 'react'
import AdvertisingSpace from './advertising-space'
import { useSidebarNavigation } from '@/hooks/workspace/sidebar/use-sidebar-navigation'
import Link from 'next/link'
import AvatarOptions from './avatar-options'
import { StorageIndicator } from '../repository/storage-indicator'
import { cn } from '@workspace/ui/lib/utils'

const FooterSidebar = () => {
    const { nanoId, isActive } = useSidebarNavigation()
    const isSettingsActive = isActive("settings")
    return (
        <SidebarFooter>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        isActive={isSettingsActive}
                        className={cn(isSettingsActive && "border ")}
                    >
                        <Link href={nanoId ? `/w/${nanoId}/settings` : "#"} prefetch={true}>
                            <Settings />
                            <span>Configuración</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => { }}>
                        <HelpCircle />
                        <span>Centro de ayuda</span>
                    </SidebarMenuButton>
                </SidebarMenuItem>
                <AdvertisingSpace />

                <div className="mt-2 px-1">
                    <StorageIndicator compact={true} />
                </div>

                <div className="mt-2">
                    <AvatarOptions />
                </div>
            </SidebarMenu>
        </SidebarFooter>
    )
}

export default FooterSidebar