"use client"

import React from "react"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Check, MousePointer, PanelLeftClose, PanelLeftOpen } from "lucide-react"
import { useSidebarModeStore, SidebarDisplayMode } from "@/store/sidebar-mode-store"
import { cn } from "@workspace/ui/lib/utils"

interface SidebarModeSelectorProps {
    isExpanded: boolean
}

export function SidebarModeSelector({ isExpanded }: SidebarModeSelectorProps) {
    const { mode, setMode } = useSidebarModeStore()

    const modeConfig: Record<SidebarDisplayMode, { label: string; shortLabel: string; icon: React.ComponentType<{ className?: string }>; description: string }> = {
        hover: {
            label: "Expand with hover",
            shortLabel: "Hover",
            icon: MousePointer,
            description: "Se abre al pasar el cursor",
        },
        expanded: {
            label: "Dejar expandido",
            shortLabel: "Expandido",
            icon: PanelLeftOpen,
            description: "Fijo abierto siempre",
        },
        collapsed: {
            label: "Dejar cerrado",
            shortLabel: "Cerrado",
            icon: PanelLeftClose,
            description: "Fijo solo iconos",
        },
    }

    const CurrentIcon = modeConfig[mode].icon

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    className="w-full h-9 flex items-center rounded-lg text-sidebar-foreground/75 hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground transition-all cursor-pointer select-none outline-hidden"
                    title={`Modo: ${modeConfig[mode].label}`}
                >
                    <div className="w-10 h-9 flex items-center justify-center shrink-0">
                        <CurrentIcon className="size-4 shrink-0 text-sidebar-foreground/70" />
                    </div>
                    <div className={cn(
                        "flex items-center justify-between flex-1 min-w-0 pr-2",
                        isExpanded
                            ? "opacity-100 translate-x-0 transition-[opacity,transform] duration-150 delay-75 ease-out"
                            : "opacity-0 -translate-x-1 w-0 pointer-events-none transition-[opacity] duration-75 ease-in"
                    )}>
                        <span className="text-xs font-medium truncate whitespace-nowrap text-sidebar-foreground">
                            {modeConfig[mode].label}
                        </span>
                        <span className="text-[10px] text-muted-foreground uppercase tracking-wider bg-muted/60 px-1.5 py-0.5 rounded shrink-0 ml-2">
                            {modeConfig[mode].shortLabel}
                        </span>
                    </div>
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="end">
                <DropdownMenuLabel className="text-[11px] font-medium text-muted-foreground">
                    Comportamiento del sidebar
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {(["hover", "expanded", "collapsed"] as SidebarDisplayMode[]).map((m) => {
                    const cfg = modeConfig[m]
                    const Icon = cfg.icon
                    const isSelected = mode === m
                    return (
                        <DropdownMenuItem
                            key={m}
                            onClick={() => setMode(m)}
                            className={cn(
                                "flex items-center justify-between px-2 py-1.5 cursor-pointer rounded-sm",
                                isSelected && "bg-accent text-accent-foreground font-medium"
                            )}
                        >
                            <div className="flex items-center gap-2.5">
                                <Icon className="size-4 shrink-0 text-muted-foreground" />
                                <div className="flex flex-col text-left">
                                    <span className="text-xs">{cfg.label}</span>
                                    <span className="text-[10px] text-muted-foreground">{cfg.description}</span>
                                </div>
                            </div>
                            {isSelected && <Check className="size-3.5 text-primary shrink-0 ml-2" />}
                        </DropdownMenuItem>
                    )
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
