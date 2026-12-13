"use client"

import { cn } from "@workspace/ui/lib/utils"
import {
    Users,
    ClipboardList,
    CheckSquare,
    BarChart3,
    FileText,
    Settings,
    Copy,
    Check,
    LayoutDashboard,
    PackageOpen,
    NotebookText,
} from "lucide-react"
import { useState } from "react"
import { Clase } from "@/types/classes"
import ClassDetailHeader from "./class-detail-header-sidebar"
import { Button } from "@workspace/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@workspace/ui/components/input-group"
import { usePathname, useParams } from "next/navigation"
import Link from "next/link"

export type ClassSection =
    | "tablero"
    | "archivos"
    | "estudiantes"
    | "planeacion"
    | "tareas"
    | "valoraciones"
    | "asistencia"
    | "informes"
    | "configuracion"

export const CLASS_SECTIONS: {
    id: ClassSection
    label: string
    icon: React.ElementType
    segment: string
}[] = [
        { id: "tablero", label: "Tablero", icon: LayoutDashboard, segment: "" },
        { id: "archivos", label: "Archivos", icon: PackageOpen, segment: "repository" },
        { id: "estudiantes", label: "Estudiantes", icon: Users, segment: "students" },
        { id: "planeacion", label: "Planeación", icon: NotebookText, segment: "planning" },
        { id: "tareas", label: "Tareas", icon: ClipboardList, segment: "homeworks" },
        { id: "valoraciones", label: "Valoraciones", icon: BarChart3, segment: "evaluations" },
        { id: "asistencia", label: "Asistencia", icon: CheckSquare, segment: "attendance" },
        { id: "informes", label: "Informes", icon: FileText, segment: "reports" },
        { id: "configuracion", label: "Configuración", icon: Settings, segment: "settings" },
    ]

interface ClassDetailSidebarProps {
    clase: Clase
    activeSection?: ClassSection
    onSectionChange?: (section: ClassSection) => void
}

export default function ClassDetailSidebar({
    clase,
    activeSection,
    onSectionChange,
}: ClassDetailSidebarProps) {
    const inviteLink = `lenio.com.co/join/${clase.codigo}`
    const pathname = usePathname()
    const params = useParams<{ nanoId: string; claseId: string }>()

    const [isCodigoCopiado, setIsCodigoCopiado] = useState(false)
    const [isEnlaceCopiado, setIsEnlaceCopiado] = useState(false)

    const copiarCodigo = () => {
        navigator.clipboard.writeText(clase.codigo || clase.id || "")
        setIsCodigoCopiado(true)
        setTimeout(() => setIsCodigoCopiado(false), 2000)
    }

    const copiarEnlace = () => {
        navigator.clipboard.writeText(`https://${inviteLink}`)
        setIsEnlaceCopiado(true)
        setTimeout(() => setIsEnlaceCopiado(false), 2000)
    }

    const workspaceNanoId = params?.nanoId ?? clase.workspaceId
    const currentClaseId = params?.claseId ?? clase.nanoId
    const basePath = `/w/${workspaceNanoId}/classes/${currentClaseId}`

    const isItemActive = (id: ClassSection, segment: string) => {
        if (activeSection) return activeSection === id
        if (!pathname) return false
        if (segment === "") {
            return pathname === basePath
        }
        return pathname.startsWith(`${basePath}/${segment}`)
    }

    return (
        <aside className="w-64 shrink-0 flex flex-col justify-between border-r h-full">
            {/* Navigation */}
            <div className="p-4">
                <ClassDetailHeader clase={clase!} />
                <nav className="flex flex-col gap-0.5 flex-1">
                    {CLASS_SECTIONS.map(({ id, label, icon: Icon, segment }) => {
                        const active = isItemActive(id, segment)
                        const target = segment === "" ? basePath : `${basePath}/${segment}`
                        return (
                            <Button
                                key={id}
                                variant="ghost"
                                size="sm"
                                asChild
                                className={cn(
                                    "flex items-center justify-start gap-2.5 rounded-md h-8 text-sm px-2.5 w-full select-none transition-colors",
                                    active
                                        ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium shadow-xs"
                                        : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                                )}
                            >
                                <Link href={target} prefetch={true} onClick={() => onSectionChange?.(id)}>
                                    <Icon className="size-4 shrink-0" />
                                    <span className="truncate">{label}</span>
                                </Link>
                            </Button>
                        )
                    })}
                </nav>
            </div>
            {/* Footer: código e invitación */}
            <div className="p-4 border-t">
                <div className="flex flex-col gap-3 px-1">
                    <div>
                        <p className="text-xs text-muted-foreground mb-1">Código de la clase</p>
                        <div className="flex items-center justify-between">
                            <InputGroup>
                                <InputGroupInput placeholder={`${clase.codigo}`} readOnly />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton onClick={copiarCodigo}>
                                        {isCodigoCopiado ? <Check /> : <Copy />}
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                    </div>
                    <div>
                        <p className="text-xs text-muted-foreground mb-1">Enlace de invitación</p>
                        <div className="flex items-center justify-between gap-2">
                            <InputGroup>
                                <InputGroupInput placeholder={`https://${inviteLink}`} readOnly />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton onClick={copiarEnlace}>
                                        {isEnlaceCopiado ? <Check /> : <Copy />}
                                    </InputGroupButton>
                                </InputGroupAddon>
                            </InputGroup>
                        </div>
                    </div>
                </div>
            </div>
        </aside>
    )
}
