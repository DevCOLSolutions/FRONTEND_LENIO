import * as React from "react"

import { cn } from "@workspace/ui/lib/utils"

export interface AppShellProps {
  /** Barra superior a todo el ancho (usa `AppNavbar`). */
  navbar: React.ReactNode
  /** Riel de módulos (usa `AppRail`). */
  rail?: React.ReactNode
  /** Panel contextual del módulo activo (usa `ContextPanel`); vive dentro del contenedor. */
  panel?: React.ReactNode
  /** Barra lateral derecha (por ejemplo, un asistente): vive debajo del navbar y empuja el contenido. */
  aside?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/**
 * Estructura base de la app: navbar fijo arriba y, debajo, el riel y un
 * contenedor blanco que llega hasta los bordes derecho e inferior. El contenedor
 * solo se redondea en la esquina que toca al navbar y al riel, y agrupa el panel
 * contextual junto al contenido. Solo el contenido hace scroll.
 */
export function AppShell({
  navbar,
  rail,
  panel,
  aside,
  children,
  className,
}: AppShellProps) {
  return (
    <div
      data-slot="app-shell"
      className={cn("flex h-svh flex-col overflow-hidden bg-shell", className)}
    >
      <header data-slot="app-shell-navbar" className="shrink-0">
        {navbar}
      </header>

      <div className="flex min-h-0 flex-1">
        {rail}
        <div
          data-slot="app-shell-body"
          className="relative flex min-w-0 flex-1 overflow-hidden rounded-tl-lg border-t border-l border-foreground/15 bg-background"
        >
          {panel}
          <main
            data-slot="app-shell-content"
            data-loader-host
            className="relative flex min-w-0 flex-1 flex-col overflow-y-auto"
          >
            {children}
          </main>
          {aside}
        </div>
      </div>
    </div>
  )
}
