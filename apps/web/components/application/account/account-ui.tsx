"use client"

import { Badge } from "@workspace/ui/components/badge"
import { Loader2 } from "lucide-react"

/** Fila de información de la cuenta: título, descripción y una acción o estado a la derecha. */
export function Row({ title, description, children }: { title: string; description?: string; children?: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-6 rounded-lg border border-border bg-card px-4 py-3">
            <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-foreground">{title}</p>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {children && <div className="shrink-0">{children}</div>}
        </div>
    )
}

/** Opción que todavía no está disponible. */
export function Soon({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
    return (
        <div className="flex items-start gap-3 rounded-lg border border-dashed border-border px-4 py-4">
            <Icon className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-foreground">{title}</p>
                    <Badge variant="secondary">Próximamente</Badge>
                </div>
                <p className="text-sm text-muted-foreground">{description}</p>
            </div>
        </div>
    )
}

/** Tarjeta con un formulario o un bloque de contenido. */
export function Panel({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <div className="space-y-4 rounded-lg border border-border bg-card p-4">
            <div className="space-y-0.5">
                <p className="text-sm font-medium text-foreground">{title}</p>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            {children}
        </div>
    )
}

export function PanelLoading() {
    return (
        <div className="flex items-center gap-2 py-6 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Cargando…
        </div>
    )
}

export function PanelError({ message }: { message: string }) {
    return <p className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{message}</p>
}

export function formatDateTime(iso?: string | null): string {
    if (!iso) return "—"
    return new Date(iso).toLocaleString("es", { dateStyle: "medium", timeStyle: "short" })
}
