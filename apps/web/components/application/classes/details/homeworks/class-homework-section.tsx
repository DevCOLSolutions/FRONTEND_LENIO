"use client"

import { useState } from "react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { ChevronRight } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useTareas } from "@/hooks/homeworks/use-homeworks"
import { EstadoTarea } from "@/types/homeworks"
import { TareaCard } from "./class-homework-card"

interface TareasSectionProps {
    claseId: string
    estado: EstadoTarea
    label: string
    defaultOpen?: boolean
}

export default function TareasSection({ claseId, estado, label, defaultOpen = false }: TareasSectionProps) {
    const [open, setOpen] = useState(defaultOpen)
    const { data, isLoading } = useTareas(claseId, open ? estado : undefined)

    // cuenta total sin cargar contenido — fetch separado liviano
    const items = data?.items ?? []

    return (
        <Collapsible open={open} onOpenChange={setOpen}>
            <CollapsibleTrigger className="flex items-center gap-2 w-full py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                <ChevronRight className={cn("size-4 transition-transform", open && "rotate-90")} />
                {label}
                {open && !isLoading && (
                    <span className="text-xs text-muted-foreground">({items.length})</span>
                )}
            </CollapsibleTrigger>
            <CollapsibleContent>
                {isLoading ? (
                    <div className="grid grid-cols-4 gap-3 py-3">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="h-36 rounded-xl bg-muted animate-pulse" />
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-3 pl-6">
                        No hay tareas en este estado.
                    </p>
                ) : (
                    <div className="grid grid-cols-4 gap-3 py-3">
                        {items.map((tarea) => (
                            <TareaCard key={tarea.id} tarea={tarea} />
                        ))}
                    </div>
                )}
            </CollapsibleContent>
        </Collapsible>
    )
}