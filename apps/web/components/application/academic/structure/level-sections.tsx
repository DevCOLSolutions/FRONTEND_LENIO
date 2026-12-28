"use client"

import { useState, type ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { cn } from "@workspace/ui/lib/utils"
import type { SchoolStage } from "@/types/academic-structure"

export interface LevelSection {
    value: SchoolStage
    label: string
    /** Lo que se lee sin abrirlo. */
    summary: string
    /** Algo por revisar adentro. */
    alert?: string
    content: ReactNode
}

/** Un bloque por nivel del colegio. Solo uno abierto a la vez. */
export function LevelSections({ sections, initial = null }: { sections: LevelSection[]; initial?: SchoolStage | null }) {
    const [open, setOpen] = useState<SchoolStage | null>(initial)

    return (
        <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
            {sections.map((s) => (
                <Collapsible key={s.value} open={open === s.value} onOpenChange={(isOpen) => setOpen(isOpen ? s.value : null)}>
                    <CollapsibleTrigger className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset">
                        <span className="min-w-0 flex-1">
                            <span className="block text-sm font-medium text-foreground">{s.label}</span>
                            <span className="block text-xs text-muted-foreground">{s.summary}</span>
                        </span>
                        {s.alert && <Badge variant="warning">{s.alert}</Badge>}
                        <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open === s.value && "rotate-180")} />
                    </CollapsibleTrigger>
                    <CollapsibleContent className="border-t border-border px-4 pb-3">{s.content}</CollapsibleContent>
                </Collapsible>
            ))}
        </div>
    )
}
