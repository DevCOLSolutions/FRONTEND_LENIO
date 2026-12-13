"use client"

import React from "react"
import type { LucideIcon } from "lucide-react"
import { DropdownMenuItem, DropdownMenuSeparator } from "@workspace/ui/components/dropdown-menu"
import { ContextMenuItem, ContextMenuSeparator } from "@workspace/ui/components/context-menu"

/** Acción de un menú de columna (eje, instrumento o actividad). Una sola definición sirve para "⋯" y clic derecho. */
export interface NodeAction {
    key: string
    label: string
    icon: LucideIcon
    onSelect: () => void
    /** Las acciones consecutivas con el mismo grupo se muestran juntas; entre grupos va un separador */
    group: number
    destructive?: boolean
}

interface NodeMenuItemsProps {
    kind: "dropdown" | "context"
    actions: NodeAction[]
}

export function NodeMenuItems({ kind, actions }: NodeMenuItemsProps) {
    const Item = kind === "dropdown" ? DropdownMenuItem : ContextMenuItem
    const Separator = kind === "dropdown" ? DropdownMenuSeparator : ContextMenuSeparator

    return (
        <>
            {actions.map((action, i) => {
                const Icon = action.icon
                const startsGroup = i > 0 && actions[i - 1]?.group !== action.group
                return (
                    <React.Fragment key={action.key}>
                        {startsGroup && <Separator />}
                        <Item
                            onClick={action.onSelect}
                            className={action.destructive ? "text-destructive focus:text-destructive" : undefined}
                        >
                            <Icon className="size-4" />
                            <span>{action.label}</span>
                        </Item>
                    </React.Fragment>
                )
            })}
        </>
    )
}
