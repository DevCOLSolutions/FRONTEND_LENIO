import * as React from "react"
import type { LucideIcon } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

export interface RailItemData {
  key: string
  label: string
  icon: LucideIcon | React.ComponentType<React.SVGProps<SVGSVGElement>>
  /** Sin `href` el ítem se muestra como botón. `onClick` funciona en ambos casos. */
  href?: string
  onClick?: () => void
  /** Dibuja una línea separadora antes de este ítem. */
  dividerBefore?: boolean
  active?: boolean
  /** Se llama al pasar el mouse o enfocar el ítem; útil para precargar datos. */
  onIntent?: () => void
  /** Envuelve el ítem ya dibujado, por ejemplo con una tarjeta que aparece al pasar el mouse. */
  wrap?: (node: React.ReactNode) => React.ReactNode
}

export interface AppRailProps {
  /** Módulos principales, en la parte superior. */
  items: RailItemData[]
  /** Elementos al fondo del riel, por ejemplo Ajustes. */
  footerItems?: RailItemData[]
  /**
   * Componente de enlace. Por defecto `a`; en Next.js pasa `Link`
   * para conservar la navegación del cliente.
   */
  linkComponent?: React.ElementType
  className?: string
}

/** Riel vertical de módulos: ícono arriba y etiqueta debajo. */
export function AppRail({
  items,
  footerItems,
  linkComponent,
  className,
}: AppRailProps) {
  return (
    <nav
      data-slot="app-rail"
      aria-label="Módulos"
      className={cn(
        "flex w-20 shrink-0 flex-col items-center gap-5 overflow-y-auto overflow-x-hidden px-2 pt-5 pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
    >
      {items.map((item) => (
        <React.Fragment key={item.key}>
          {item.dividerBefore && (
            <div role="separator" className="h-px w-8 shrink-0 bg-border" />
          )}
          {item.wrap ? (
            item.wrap(<RailItem item={item} linkComponent={linkComponent} />)
          ) : (
            <RailItem item={item} linkComponent={linkComponent} />
          )}
        </React.Fragment>
      ))}
      {footerItems && footerItems.length > 0 && (
        <div className="mt-auto flex flex-col items-center gap-5">
          {footerItems.map((item) => (
            <RailItem
              key={item.key}
              item={item}
              linkComponent={linkComponent}
            />
          ))}
        </div>
      )}
    </nav>
  )
}

function RailItem({
  item,
  linkComponent: LinkComponent = "a",
}: {
  item: RailItemData
  linkComponent?: React.ElementType
}) {
  const Icon = item.icon
  const Component: React.ElementType = item.href ? LinkComponent : "button"
  return (
    <Component
      {...(item.href ? { href: item.href } : { type: "button" })}
      onClick={item.onClick}
      title={item.label}
      onMouseEnter={item.onIntent}
      onFocus={item.onIntent}
      aria-current={item.active ? "page" : undefined}
      data-active={item.active ? "true" : undefined}
      className={cn(
        "group flex w-full flex-col items-center gap-0.5 text-2xs leading-tight text-muted-foreground outline-none",
        "hover:text-foreground focus-visible:text-foreground"
      )}
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors",
          "group-hover:bg-foreground/5 group-hover:text-foreground",
          "group-focus-visible:ring-2 group-focus-visible:ring-ring",
          "group-data-[active=true]:bg-primary/15 group-data-[active=true]:text-primary"
        )}
      >
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span className="nav-label text-2xs w-full truncate text-center group-hover:text-foreground group-data-[active=true]:font-normal group-data-[active=true]:text-foreground">{item.label}</span>
    </Component>
  )
}
