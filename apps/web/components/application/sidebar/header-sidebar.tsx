import { SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@workspace/ui/components/sidebar'

import React from 'react'
import Image from 'next/image'


const HeaderSidebar = () => {
    return (
        <SidebarHeader>
            <SidebarMenu>
                <SidebarMenuItem>
                    <SidebarMenuButton
                        asChild
                        className="data-[slot=sidebar-menu-button]:p-1.5!"
                    >
                        <a href="#" className='flex items-start'>
                            <Image src='/LogoLenioSVG.svg' alt='Lenio' width={25} height={25}  ></Image>
                            <span className="text-xl font-semibold">Lenio.</span>
                        </a>
                    </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
        </SidebarHeader>
    )
}

export default HeaderSidebar