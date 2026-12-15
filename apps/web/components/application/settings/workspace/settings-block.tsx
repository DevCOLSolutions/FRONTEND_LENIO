import { Badge } from "@workspace/ui/components/badge"
import { cn } from "@workspace/ui/lib/utils"

/** Un grupo de ajustes: sus bloques van uno debajo del otro, separados por una línea. */
export function SettingsGroup({ children }: { children: React.ReactNode }) {
    return <div className="divide-y divide-border">{children}</div>
}

interface SettingsBlockProps {
    title: string
    description?: string
    soon?: boolean
    className?: string
    children: React.ReactNode
}

export function SettingsBlock({ title, description, soon, className, children }: SettingsBlockProps) {
    return (
        <section className={cn("space-y-5 py-8 first:pt-0 last:pb-0", className)}>
            <header className="space-y-1">
                <div className="flex items-center gap-2">
                    <h3 className="text-base font-semibold text-foreground">{title}</h3>
                    {soon && <Badge variant="secondary">Próximamente</Badge>}
                </div>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </header>
            {children}
        </section>
    )
}

/** Una fila de ajuste: texto a la izquierda y el control a la derecha. */
export function SettingsRow({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center justify-between gap-6 rounded-lg border border-border bg-card px-4 py-3">
            <div className="min-w-0 space-y-0.5">
                <p className="text-sm font-medium text-foreground">{title}</p>
                {description && <p className="text-sm text-muted-foreground">{description}</p>}
            </div>
            <div className="shrink-0">{children}</div>
        </div>
    )
}

/** Tarjeta de ajustes con su título y, a la derecha, el estado de guardado automático. */
export function SettingsCard({ title, status, children }: { title: string; status?: React.ReactNode; children: React.ReactNode }) {
    return (
        <div className="rounded-lg border border-border bg-card">
            <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3">
                <h4 className="text-sm font-medium text-foreground">{title}</h4>
                {status}
            </div>
            <div className="p-4">{children}</div>
        </div>
    )
}
