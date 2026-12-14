import type { ReactNode } from "react"
import type { LucideIcon } from "lucide-react"
import { Label } from "@workspace/ui/components/label"

/** Etiqueta de un campo del inspector con su icono al inicio. */
export default function InspectorLabel({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
    return (
        <Label className="gap-2 text-sm">
            <Icon className="size-4 shrink-0 text-muted-foreground" />
            {children}
        </Label>
    )
}
