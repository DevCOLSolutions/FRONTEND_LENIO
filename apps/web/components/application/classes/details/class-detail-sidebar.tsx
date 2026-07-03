"use client"

import { cn } from "@workspace/ui/lib/utils"
import {
    BookOpen,
    FolderOpen,
    Users,
    CalendarDays,
    ClipboardList,
    Star,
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

export type ClassSection =
    | "anuncios"
    | "archivos"
    | "estudiantes"
    | "planeacion"
    | "tareas"
    | "valoraciones"
    | "asistencia"
    | "calificaciones"
    | "informes"
    | "configuracion"

export const CLASS_SECTIONS: {
    id: ClassSection
    label: string
    icon: React.ElementType
}[] = [
        { id: "anuncios", label: "Tablero de anuncios", icon: LayoutDashboard },
        { id: "archivos", label: "Archivos", icon: PackageOpen },
        { id: "estudiantes", label: "Estudiantes", icon: Users },
        { id: "planeacion", label: "Planeación", icon: NotebookText },
        { id: "tareas", label: "Tareas", icon: ClipboardList },
        { id: "valoraciones", label: "Valoraciones", icon: BarChart3 },
        { id: "asistencia", label: "Asistencia", icon: CheckSquare },
        { id: "informes", label: "Informes", icon: FileText },
        { id: "configuracion", label: "Configuración", icon: Settings },
    ]

interface ClassDetailSidebarProps {
    clase: Clase
    activeSection: ClassSection
    onSectionChange: (section: ClassSection) => void
}



export default function ClassDetailSidebar({
    clase,
    activeSection,
    onSectionChange,
}: ClassDetailSidebarProps) {
    const inviteLink = `lenio.com.co/join/${clase.codigo}`

    const [isCopigoCopiado, setIsCodigoCopiado] = useState(false)
    const [isEnlaceCopiado, setIsEnlaceCopiado] = useState(false)

    const copiarCodigo = () => {
        navigator.clipboard.writeText(clase.codigo)
        setIsCodigoCopiado(true)
        setTimeout(() => setIsCodigoCopiado(false), 2000)
    }

    const copiarEnlace = () => {
        navigator.clipboard.writeText(`https://${inviteLink}`)
        setIsEnlaceCopiado(true)
        setTimeout(() => setIsEnlaceCopiado(false), 2000)
    }

    return (
        <aside className="w-64 shrink-0 flex flex-col justify-between border-r h-full">
            {/* Navigation */}
            <div className="p-4">
                <ClassDetailHeader clase={clase!} />
                <nav className="flex flex-col gap-0.5 flex-1">
                    {CLASS_SECTIONS.map(({ id, label, icon: Icon }) => (
                        <Button
                            key={id}
                            variant={activeSection === id ? "outline" : "ghost"}
                            onClick={() => onSectionChange(id)}
                            className={cn(
                                "flex items-center justify-start gap-2.5 rounded-lg ",
                                activeSection === id
                                    ? "bg-accent border text-primary font-medium"
                                    : "text-muted-foreground "
                            )}
                        >
                            <Icon className="size-4 shrink-0" />
                            <span className="truncate">{label}</span>
                        </Button>
                    ))}
                </nav>

            </div>
            {/* Footer: código e invitación */}
            <div className="p-4 border-t">
                <div className="  flex flex-col gap-3 px-1">
                    <div>
                        <p className="text-xs text-muted-foreground mb-1">Código de la clase</p>
                        <div className="flex items-center justify-between">

                            <InputGroup>
                                <InputGroupInput placeholder={`${clase.codigo}`} readOnly />
                                <InputGroupAddon align="inline-end">
                                    <InputGroupButton onClick={copiarCodigo}>
                                        {isCopigoCopiado ? <Check /> : <Copy />}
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
