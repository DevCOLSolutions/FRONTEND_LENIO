"use client"

import { useRef, useState } from "react"
import Link from "next/link"
import type { LucideIcon } from "lucide-react"
import { LenioLabIcon } from "@/components/application/icons/lenio-lab-icon"
import { LenioQualityIcon } from "@/components/application/icons/lenio-quality-icon"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { qualityEntry } from "@/lib/quality"
import { Popover, PopoverAnchor, PopoverContent } from "@workspace/ui/components/popover"

interface AppEntry {
    key: string
    label: string
    description: string
    icon: LucideIcon | React.ComponentType<React.SVGProps<SVGSVGElement>>
    /** Ruta relativa a /w/[nanoId]. */
    path: string
}

/** Aplicaciones que viven fuera del menú principal. Cada una abre a pantalla completa, solo con el riel. */
const MORE_APPS: AppEntry[] = [
    {
        key: "lab",
        label: "Lenio Lab",
        description: "Diseña los formatos que usas y reutilízalos.",
        icon: LenioLabIcon,
        path: "lab",
    },
]

const QUALITY_APP: AppEntry = {
    key: "quality",
    label: "Lenio Quality",
    description: "Organiza los procesos y la calidad de tu institución.",
    icon: LenioQualityIcon,
    path: "quality",
}

/** Quality se ofrece aquí a quien puede activarlo. Ya activado, tiene su propio lugar en el riel. */
export function useMoreApps(): AppEntry[] {
    const { data } = useQualityStatus()
    return qualityEntry(data) === "setup" ? [...MORE_APPS, QUALITY_APP] : MORE_APPS
}

/** Todas las apps que la persona puede abrir en este espacio, para el menú de su cuenta. */
export function useLenioApps(): AppEntry[] {
    const { data } = useQualityStatus()
    return qualityEntry(data) === "none" ? MORE_APPS : [...MORE_APPS, QUALITY_APP]
}

/** Muestra una tarjeta con las aplicaciones al pasar el mouse (o al tocar) sobre "Más Apps". */
export function MoreAppsMenu({ nanoId, children }: { nanoId?: string; children: React.ReactNode }) {
    const apps = useMoreApps()
    const [open, setOpen] = useState(false)
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

    const cancelClose = () => {
        if (closeTimer.current) clearTimeout(closeTimer.current)
        closeTimer.current = null
    }
    const show = () => {
        cancelClose()
        setOpen(true)
    }
    // Un pequeño retraso evita que se cierre al cruzar el espacio entre el ícono y la tarjeta.
    const hide = () => {
        cancelClose()
        closeTimer.current = setTimeout(() => setOpen(false), 120)
    }

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverAnchor asChild>
                <div onMouseEnter={show} onMouseLeave={hide} className="w-full">
                    {children}
                </div>
            </PopoverAnchor>
            <PopoverContent
                side="right"
                align="end"
                sideOffset={8}
                className="w-72 p-2"
                onMouseEnter={show}
                onMouseLeave={hide}
                onOpenAutoFocus={(e) => e.preventDefault()}
            >
                <p className="px-2 pt-1 pb-2 text-xs font-medium text-muted-foreground">Más aplicaciones</p>
                <ul className="space-y-1">
                    {apps.map((app) => {
                        const Icon = app.icon
                        return (
                            <li key={app.key}>
                                <Link
                                    href={nanoId ? `/w/${nanoId}/${app.path}` : "#"}
                                    onClick={() => setOpen(false)}
                                    className="flex items-start gap-3 rounded-lg p-2 outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                        <Icon className="size-5" aria-hidden="true" />
                                    </span>
                                    <span className="min-w-0">
                                        <span className="block text-sm font-medium text-foreground">{app.label}</span>
                                        <span className="block text-xs text-muted-foreground">{app.description}</span>
                                    </span>
                                </Link>
                            </li>
                        )
                    })}
                </ul>
            </PopoverContent>
        </Popover>
    )
}
