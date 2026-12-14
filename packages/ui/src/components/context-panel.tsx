import * as React from "react"
import { PanelLeftClose, type LucideIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"
import { Button } from "@workspace/ui/components/button"

export interface ContextPanelProps {
  /** Título del módulo activo, por ejemplo "Clases". */
  title: React.ReactNode
  /** Si se pasa, muestra a la derecha del título un botón para cerrar el panel. */
  onClose?: () => void
  closeLabel?: string
  /** Controles extra en el encabezado, justo antes del botón de cerrar (por ejemplo un menú). */
  actions?: React.ReactNode
  /** Contenido fijo al pie del panel, por ejemplo el selector de espacios. */
  footer?: React.ReactNode
  /** El separador del pie ocupa todo el ancho del panel, de borde a borde. */
  flushFooter?: boolean
  /** Contenido justo debajo del título, por ejemplo el selector de espacios. */
  subheader?: React.ReactNode
  children: React.ReactNode
  className?: string
}

/** Panel lateral contextual: cambia según el módulo elegido en el riel. */
export function ContextPanel({
  title,
  onClose,
  closeLabel = "Ocultar panel",
  actions,
  footer,
  flushFooter,
  subheader,
  children,
  className,
}: ContextPanelProps) {
  return (
    <aside
      data-slot="context-panel"
      className={cn(
        "hidden w-80 shrink-0 flex-col overflow-y-auto border-r border-foreground/15 bg-background p-3 lg:flex",
        className
      )}
    >
      <div className="flex items-center justify-between gap-2 pb-3 pl-2">
        <h2 className="nav-label truncate font-sans text-sm">
          {title}
        </h2>
        <div className="flex shrink-0 items-center gap-0.5">
        {actions}
        {onClose && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            onClick={onClose}
            aria-label={closeLabel}
            title={closeLabel}
            className="shrink-0 text-muted-foreground"
          >
            <PanelLeftClose className="size-4" />
          </Button>
        )}
        </div>
      </div>
      {subheader && <div className="pb-3">{subheader}</div>}
      <nav className="flex flex-col gap-1.5">{children}</nav>
      {footer && (
        <div className={cn("mt-auto border-t border-border pt-3", flushFooter && "-mx-3 -mb-3 px-3 pb-3")}>{footer}</div>
      )}
    </aside>
  )
}

export interface ContextPanelGroupProps {
  label: React.ReactNode
  children: React.ReactNode
  className?: string
}

/** Grupo con encabezado pequeño dentro del panel. */
export function ContextPanelGroup({
  label,
  children,
  className,
}: ContextPanelGroupProps) {
  return (
    <div className={cn("mt-4 flex flex-col gap-0.5", className)}>
      <p className="px-2 pb-1 text-xs font-medium text-muted-foreground">
        {label}
      </p>
      {children}
    </div>
  )
}

export interface ContextPanelItemProps {
  label: string
  href: string
  icon?: LucideIcon
  /** Elemento personalizado a la izquierda (por ejemplo un cuadro de color con ícono); reemplaza a `icon`. */
  leading?: React.ReactNode
  active?: boolean
  /** Contador opcional a la derecha, por ejemplo pendientes. */
  badge?: React.ReactNode
  linkComponent?: React.ElementType
}

/** Enlace del panel contextual. */
export function ContextPanelItem({
  label,
  href,
  icon: Icon,
  leading,
  active,
  badge,
  linkComponent: LinkComponent = "a",
}: ContextPanelItemProps) {
  return (
    <LinkComponent
      href={href}
      aria-current={active ? "page" : undefined}
      data-active={active ? "true" : undefined}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-muted-foreground outline-none transition-colors",
        "hover:bg-accent/60 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        "data-[active=true]:bg-accent data-[active=true]:font-medium data-[active=true]:text-accent-foreground"
      )}
    >
      {leading ?? (Icon && <Icon className="size-4 shrink-0" aria-hidden="true" />)}
      <span className="truncate">{label}</span>
      {badge != null && (
        <span className="ml-auto rounded-md bg-warning-subtle px-1.5 text-xs font-medium text-foreground">
          {badge}
        </span>
      )}
    </LinkComponent>
  )
}
