"use client"

import type { ReactNode } from "react"
import { ChevronDown } from "lucide-react"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"

interface InspectorSectionProps {
    title: string
    defaultOpen?: boolean
    children: ReactNode
}

/** Sección plegable del panel de propiedades: solo el título y una flecha al final. */
export default function InspectorSection({ title, defaultOpen = false, children }: InspectorSectionProps) {
    return (
        <Collapsible defaultOpen={defaultOpen} className="">
            <CollapsibleTrigger className="group flex h-12 w-full items-center justify-between text-sm font-medium outline-none focus-visible:underline">
                {title}
                <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </CollapsibleTrigger>
            <CollapsibleContent className="mb-3 flex flex-col gap-4 rounded-xl bg-muted/30 p-3">{children}</CollapsibleContent>
        </Collapsible>
    )
}
