import type { ReactNode } from "react"

/** Una preferencia académica del espacio: título, para qué sirve, su acción principal y su contenido. */
export function PreferenceCard({ title, description, action, children }: { title: string; description: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section className="rounded-lg border border-border bg-card">
            <header className="flex flex-wrap items-start justify-between gap-3 border-b border-border px-4 py-3">
                <div className="min-w-0 space-y-0.5">
                    <h4 className="text-sm font-medium text-foreground">{title}</h4>
                    <p className="text-xs text-muted-foreground">{description}</p>
                </div>
                {action}
            </header>
            <div className="p-4">{children}</div>
        </section>
    )
}
