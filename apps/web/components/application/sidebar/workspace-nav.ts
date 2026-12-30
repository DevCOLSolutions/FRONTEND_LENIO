"use client"

import {
    BookOpen,
    CalendarClock,
    CalendarDays,
    CalendarRange,
    GraduationCap,
    House,
    LayoutGrid,
    MessageSquare,
    PackageOpen,
    Trash2,
    Users,
    type LucideIcon,
} from "lucide-react"
import { useSidebarNavigation } from "@/hooks/workspace/sidebar/use-sidebar-navigation"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"

interface NavLinkDef {
    label: string
    icon: LucideIcon
    /** Ruta relativa a /w/[nanoId]; vacío es el inicio. */
    path: string
    institutionalOnly?: boolean
    /** Rutas (relativas a /w/[nanoId]) que, aunque empiecen igual, pertenecen a otro enlace. */
    excludePaths?: string[]
}

interface NavModuleDef {
    key: string
    /** Etiqueta corta del riel. */
    label: string
    /** Título completo en el encabezado del panel contextual. */
    title: string
    icon: LucideIcon
    links: NavLinkDef[]
    /** No aparece en el riel (su código se conserva para retomarlo después). */
    hiddenInRail?: boolean
}

/** Los cuatro módulos del riel y los enlaces que muestra el panel contextual de cada uno. */
const NAV_MODULES: NavModuleDef[] = [
    {
        key: "workspace",
        label: "Espacio",
        title: "Espacio de trabajo",
        icon: LayoutGrid,
        links: [
            { label: "Inicio", icon: House, path: "" },
            { label: "Años escolares", icon: CalendarRange, path: "school-years" },
            { label: "Clases", icon: BookOpen, path: "classes" },
            { label: "Mi horario", icon: CalendarClock, path: "my-schedule", institutionalOnly: true },
            { label: "Académico", icon: GraduationCap, path: "academic", institutionalOnly: true },
        ],
    },
    {
        key: "resources",
        label: "Recursos",
        title: "Recursos",
        icon: PackageOpen,
        links: [
            {
                label: "Mi unidad",
                icon: PackageOpen,
                path: "repository",
                excludePaths: ["repository/shared", "repository/trash"],
            },
            { label: "Compartidos conmigo", icon: Users, path: "repository/shared" },
            { label: "Papelera", icon: Trash2, path: "repository/trash" },
        ],
    },
    {
        key: "communication",
        label: "Comunicación",
        title: "Comunicación",
        icon: MessageSquare,
        hiddenInRail: true,
        links: [{ label: "Mensajes", icon: MessageSquare, path: "inbox" }],
    },
    {
        key: "agenda",
        label: "Agenda",
        title: "Agenda",
        icon: CalendarDays,
        links: [{ label: "Agenda", icon: CalendarDays, path: "calendar" }],
    },
]

export interface NavLink extends NavLinkDef {
    href: string
    active: boolean
}

export interface NavModule extends Omit<NavModuleDef, "links"> {
    links: NavLink[]
    href: string
    active: boolean
}

/** Módulos de navegación ya resueltos (href y estado activo) para el workspace actual. */
export function useWorkspaceNav() {
    const { nanoId, isActive } = useSidebarNavigation()
    const activeWorkspace = useWorkspaceStore((s) => s.active)
    const isInstitutional = useIsInstitutionalWorkspace()

    const hrefFor = (path: string) => {
        if (!nanoId) return "#"
        return path === "" ? `/w/${nanoId}` : `/w/${nanoId}/${path}`
    }

    const modules: NavModule[] = NAV_MODULES.map((m) => {
        const links = m.links
            .filter((l) => !l.institutionalOnly || isInstitutional)
            .map((l) => ({
                ...l,
                href: hrefFor(l.path),
                active: isActive(l.path) && !l.excludePaths?.some((p) => isActive(p)),
            }))
        return {
            key: m.key,
            label: m.label,
            title: m.title,
            icon: m.icon,
            hiddenInRail: m.hiddenInRail,
            links,
            href: links[0]?.href ?? "#",
            active: links.some((l) => l.active),
        }
    })

    return {
        nanoId,
        isActive,
        isInstitutional,
        wsId: activeWorkspace?.nanoId || activeWorkspace?.publicId || nanoId,
        modules,
        activeModule: modules.find((m) => m.active),
    }
}
