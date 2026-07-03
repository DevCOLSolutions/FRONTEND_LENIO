"use client"

import React from 'react'
import WorkspaceSelect from '../sidebar/workspace-select'
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@workspace/ui/components/breadcrumb"
import { useWorkspaceStore } from '@/store/workspace-store'
import { usePathname } from 'next/navigation'
import { routeLabels } from '@/lib/breadcrumbs'
import { SidebarTrigger } from '@workspace/ui/components/sidebar'
import AvatarOptions from './avatar-options'
import { Button } from '@workspace/ui/components/button'
import { Bell, Search } from 'lucide-react'
import { useClaseStore } from '@/store/class-store'


function Navbar() {
    const allWorkspacesUser = useWorkspaceStore((s) => s.all)
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const pathname = usePathname()

    // /w/f6as5a1/repositorio → ["w", "f6as5a1", "repositorio"]
    const segments = pathname.split("/").filter(Boolean)

    // quita "w" y el nanoId, deja solo las secciones
    const sections = segments.slice(2)
    const breadcrumbSections = sections.length === 0 ? ["inicio"] : sections
    const activeClase = useClaseStore((s) => s.active)

    const getLabel = (segment: string) => {
        // si parece un nanoId (no está en routeLabels) y hay clase activa
        if (!routeLabels[segment]) {
            if (activeClase && segment === activeClase.nanoId) {
                return activeClase.nombre
            }
            return null // no mostrar nada hasta tener el nombre
        }
        return routeLabels[segment]
    }
    return (
        <div className='flex w-full h-14  items-center'>
            <div className="flex w-full items-center justify-between">
                <div className="flex items-center">
                    <div className='ml-4 border-r pr-4'>
                        <SidebarTrigger />
                    </div>
                    <Breadcrumb>
                        <BreadcrumbList>
                            <BreadcrumbItem className='ml-4'>
                                <WorkspaceSelect workspaces={allWorkspacesUser} />
                            </BreadcrumbItem>

                            {breadcrumbSections.map((section, index) => {
                                const isLast = index === breadcrumbSections.length - 1
                                const label = getLabel(section)

                                if (!label) return null
                                const href = `/w/${activeWorkspace?.nanoId}/${sections.slice(0, index + 1).join("/")}`

                                return (
                                    <React.Fragment key={section}>
                                        <BreadcrumbSeparator />
                                        <BreadcrumbItem>
                                            {isLast ? (
                                                <BreadcrumbPage>{label}</BreadcrumbPage>
                                            ) : (
                                                <BreadcrumbLink href={href}>{label}</BreadcrumbLink>
                                            )}
                                        </BreadcrumbItem>
                                    </React.Fragment>
                                )
                            })}
                        </BreadcrumbList>
                    </Breadcrumb>
                </div>
                <div className="flex items-center mr-4 gap-3">
                    <Button variant="outline" size="icon"><Search /></Button>
                    <Button variant="outline" size="icon"><Bell /></Button>
                    <AvatarOptions />

                </div>
            </div>
        </div>
    )
}

export default Navbar