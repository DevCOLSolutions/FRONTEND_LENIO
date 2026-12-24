import type { ReactNode } from "react"
import { Label } from "@workspace/ui/components/label"

/** Fila de ajuste: qué es y para qué sirve a la izquierda, el control a la derecha. */
export function SettingsRow({ label, help, htmlFor, children }: { label: string; help: string; htmlFor?: string; children: ReactNode }) {
    return (
        <div className="grid gap-2 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
            <div className="space-y-0.5">
                <Label htmlFor={htmlFor}>{label}</Label>
                <p className="text-xs text-muted-foreground">{help}</p>
            </div>
            <div className="min-w-0 space-y-1">{children}</div>
        </div>
    )
}
