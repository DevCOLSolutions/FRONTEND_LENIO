"use client"

import { BookOpen, CircleHelp, ExternalLink, GraduationCap, Activity } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { externalLinks } from "@/lib/links"

const HELP_LINKS = [
    { label: "Documentación", description: "Guías para cada parte de Lenio", href: externalLinks.lenio.docs, icon: BookOpen },
    { label: "Tutoriales", description: "Aprende paso a paso", href: externalLinks.lenio.tutorials, icon: GraduationCap },
    { label: "Estado de Lenio", description: "Mira si todo funciona", href: externalLinks.lenio.status, icon: Activity },
]

/** Botón "?" de la barra superior: lleva a la documentación, los tutoriales y el estado del servicio. */
export function HelpMenu() {
    return (
        <Popover>
            <Tooltip>
                <TooltipTrigger asChild>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label="Ayuda" className="size-9">
                            <CircleHelp className="size-5" />
                        </Button>
                    </PopoverTrigger>
                </TooltipTrigger>
                <TooltipContent side="bottom">Ayuda</TooltipContent>
            </Tooltip>
            <PopoverContent align="end" className="w-72 p-2">
                <p className="px-2 pt-1 pb-2 text-sm font-semibold text-foreground">¿Necesitas ayuda?</p>
                {HELP_LINKS.map((item) => (
                    <a
                        key={item.label}
                        href={item.href}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-3 rounded-lg p-2 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
                    >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <item.icon className="size-4" aria-hidden="true" />
                        </span>
                        <span className="flex min-w-0 flex-col leading-tight">
                            <span className="text-sm font-medium text-foreground">{item.label}</span>
                            <span className="truncate text-xs text-muted-foreground">{item.description}</span>
                        </span>
                        <ExternalLink className="ml-auto size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </a>
                ))}
            </PopoverContent>
        </Popover>
    )
}
