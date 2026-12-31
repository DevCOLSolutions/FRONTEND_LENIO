"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
    BarChart3,
    CheckSquare,
    ClipboardList,
    House,
    NotebookText,
    PackageOpen,
    Settings,
    Users,
    type LucideIcon,
} from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { cn } from "@workspace/ui/lib/utils"

interface ClassTab {
    id: string
    label: string
    icon: LucideIcon
    /** Ruta relativa a la clase. */
    segment: string
}

/** "Inicio" es la pantalla de entrada de la clase, con su información general. */
export const CLASS_TABS: ClassTab[] = [
    { id: "inicio", label: "Inicio", icon: House, segment: "" },
    { id: "archivos", label: "Archivos", icon: PackageOpen, segment: "repository" },
    { id: "estudiantes", label: "Estudiantes", icon: Users, segment: "students" },
    { id: "planeacion", label: "Planeación", icon: NotebookText, segment: "planning" },
    { id: "tareas", label: "Tareas", icon: ClipboardList, segment: "homeworks" },
    { id: "valoraciones", label: "Valoraciones", icon: BarChart3, segment: "evaluations" },
    { id: "asistencia", label: "Asistencia", icon: CheckSquare, segment: "attendance" },
    { id: "configuracion", label: "Configuración", icon: Settings, segment: "settings" },
]

/** Lo que ve quien consulta la clase de otro docente. */
export const CONSULT_SEGMENTS = ["students", "evaluations", "attendance"]

/** Pestañas horizontales de la clase. Cada una ocupa solo lo que necesita su texto. */
export function ClassDetailTabs({ basePath, studentCount, consulting }: { basePath: string; studentCount?: number; consulting?: boolean }) {
    const pathname = usePathname() ?? ""

    return (
        <nav aria-label="Secciones de la clase" className="-mb-px overflow-x-auto">
            <ul className="flex w-max min-w-full items-end gap-1">
                {CLASS_TABS.filter((tab) => !consulting || CONSULT_SEGMENTS.includes(tab.segment)).map(({ id, label, icon: Icon, segment }) => {
                    const href = segment ? `${basePath}/${segment}` : basePath
                    const active = segment ? pathname.startsWith(href) : pathname === href || pathname === `${href}/`
                    return (
                        <li key={id}>
                            <Link
                                href={href}
                                prefetch
                                aria-current={active ? "page" : undefined}
                                // Si la pestaña activa queda fuera de la vista, se desplaza hasta ella.
                                ref={(el) => {
                                    if (active) el?.scrollIntoView({ inline: "nearest", block: "nearest" })
                                }}
                                className={cn(
                                    "relative inline-flex h-11 items-center gap-2 rounded-t-lg border-b-2 px-4 text-sm whitespace-nowrap outline-none transition-colors",
                                    "focus-visible:ring-2 focus-visible:ring-ring",
                                    active
                                        ? "border-primary bg-primary/10 font-medium text-primary"
                                        : "border-transparent text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                )}
                            >
                                <Icon className="size-4 shrink-0" aria-hidden="true" />
                                {label}
                                {id === "estudiantes" && studentCount !== undefined && (
                                    <Badge variant={active ? "default" : "secondary"} className="px-1.5 tabular-nums">
                                        {studentCount}
                                    </Badge>
                                )}
                            </Link>
                        </li>
                    )
                })}
            </ul>
        </nav>
    )
}
