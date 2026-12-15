"use client"

import {
    Bell,
    BookOpen,
    CalendarDays,
    CalendarCheck,
    ChartColumn,
    FolderOpen,
    HelpCircle,
    House,
    Inbox,
    ListChecks,
    Megaphone,
    MessageSquare,
    MoreHorizontal,
    Settings,
    Users,
} from "lucide-react"
import { AppShell } from "@workspace/ui/components/app-shell"
import { AppNavbar, NavbarSearch } from "@workspace/ui/components/app-navbar"
import { AppRail, type RailItemData } from "@workspace/ui/components/app-rail"
import {
    ContextPanel,
    ContextPanelGroup,
    ContextPanelItem,
} from "@workspace/ui/components/context-panel"
import { Button } from "@workspace/ui/components/button"
import { SettingsSectionCard } from "@/components/application/layouts"

// Datos de ejemplo solo para esta galería (no provienen de la API).
const RAIL_ITEMS: RailItemData[] = [
    { key: "home", label: "Inicio", icon: House, href: "#" },
    { key: "classes", label: "Clases", icon: BookOpen, href: "#", active: true },
    { key: "calendar", label: "Calendario", icon: CalendarDays, href: "#" },
    { key: "files", label: "Archivos", icon: FolderOpen, href: "#" },
    { key: "messages", label: "Mensajes", icon: MessageSquare, href: "#" },
    { key: "more", label: "Más", icon: MoreHorizontal, href: "#" },
]

const RAIL_FOOTER: RailItemData[] = [
    { key: "settings", label: "Configuración", icon: Settings, href: "#" },
]

export function ShellGallerySection() {
    return (
        <SettingsSectionCard
            title="AppShell (navbar + riel + panel contextual)"
            description="Estructura base de la app. Los tres planos se distinguen por tono: marco, panel y contenido."
        >
            <AppShell
                className="h-[460px] overflow-hidden rounded-xl border border-border"
                navbar={
                    <AppNavbar
                        brand={<span className="font-heading text-base font-bold">Lenio</span>}
                        start={<span className="truncate text-sm font-medium">Institución de ejemplo</span>}
                        center={<NavbarSearch placeholder="Buscar clases, estudiantes…" shortcut="Ctrl K" />}
                        end={
                            <>
                                <Button variant="ghost" size="icon-sm" aria-label="Ayuda">
                                    <HelpCircle className="size-4" />
                                </Button>
                                <Button variant="ghost" size="icon-sm" aria-label="Notificaciones">
                                    <Bell className="size-4" />
                                </Button>
                            </>
                        }
                    />
                }
                rail={<AppRail items={RAIL_ITEMS} footerItems={RAIL_FOOTER} />}
                panel={
                    <ContextPanel title="Clases">
                        <ContextPanelItem label="Mi bandeja" href="#" icon={Inbox} badge={2} />
                        <ContextPanelItem label="Pendientes" href="#" icon={ListChecks} badge={6} />
                        <ContextPanelGroup label="Clase de ejemplo">
                            <ContextPanelItem label="Anuncios" href="#" icon={Megaphone} />
                            <ContextPanelItem label="Estudiantes" href="#" icon={Users} active />
                            <ContextPanelItem label="Asistencia" href="#" icon={CalendarCheck} />
                            <ContextPanelItem label="Evaluaciones" href="#" icon={ChartColumn} />
                        </ContextPanelGroup>
                    </ContextPanel>
                }
            >
                <div className="p-6">
                    <h1 className="text-2xl font-bold tracking-tight">Estudiantes</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Área de contenido sobre el plano más claro.
                    </p>
                </div>
            </AppShell>
        </SettingsSectionCard>
    )
}
