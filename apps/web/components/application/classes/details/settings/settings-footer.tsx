import type { ReactNode } from "react"

/** Pie de cada vista de configuración: el botón de guardar queda siempre abajo, en el mismo sitio. */
export function SettingsFooter({ children }: { children: ReactNode }) {
    return <div className="sticky bottom-0 mt-auto flex items-center justify-end gap-3 border-t border-border bg-background py-3">{children}</div>
}
