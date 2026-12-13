import { SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'

import React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useWorkspaceStore } from '@/store/workspace-store'

const HeaderSidebar = () => {
    const active = useWorkspaceStore((s) => s.active)
    const homeHref = active?.nanoId ? `/w/${active.nanoId}` : "/"

    return (
        <SidebarHeader>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        className="data-[slot=sidebar-menu-button]:p-1.5!"
                    >
                        <Link href={homeHref} className='flex items-start' prefetch={true}>
                            <Image src='/LogoLenioSVG.svg' alt='Lenio' width={25} height={25} />
                            <span className="text-xl font-semibold">Lenio.</span>
                        </Link>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarHeader>
    )
}

export default HeaderSidebar