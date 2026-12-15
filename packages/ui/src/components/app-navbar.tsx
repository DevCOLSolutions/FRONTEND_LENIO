import * as React from "react"
import { Search } from "lucide-react"

import { cn } from "@workspace/ui/lib/utils"

export interface AppNavbarProps {
  /** Logo de la marca; se centra en una zona del ancho del riel. */
  brand: React.ReactNode
  /** Zona junto a la marca, por ejemplo el selector de institución. */
  start?: React.ReactNode
  /** Zona central, por ejemplo `NavbarSearch`. */
  center?: React.ReactNode
  /** Acciones del lado derecho: año, ayuda, notificaciones, usuario. */
  end?: React.ReactNode
  className?: string
}

/** Navbar fijo de 56px que ocupa el 100% del ancho. */
export function AppNavbar({
  brand,
  start,
  center,
  end,
  className,
}: AppNavbarProps) {
  return (
    <div
      data-slot="app-navbar"
      className={cn("flex h-14 w-full items-center gap-3 pr-3", className)}
    >
      {/* Mismo ancho que el riel (w-20): el logo queda centrado sobre sus íconos. */}
      <div className="flex w-20 shrink-0 items-center justify-center">{brand}</div>
      {start && <div className="flex min-w-0 items-center gap-2">{start}</div>}
      <div className="flex flex-1 justify-center">{center}</div>
      {end && <div className="flex shrink-0 items-center gap-1.5">{end}</div>}
    </div>
  )
}

export interface NavbarSearchProps {
  placeholder?: string
  /** Atajo que se muestra a la derecha, por ejemplo "Ctrl K". */
  shortcut?: string
  onClick?: () => void
  className?: string
}

/** Botón con forma de campo de búsqueda; abre el buscador o la paleta de comandos. */
export function NavbarSearch({
  placeholder = "Buscar",
  shortcut,
  onClick,
  className,
}: NavbarSearchProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-slot="navbar-search"
      className={cn(
        "flex h-10 w-full max-w-md items-center gap-2 rounded-lg border border-border bg-background px-3 text-sm text-muted-foreground",
        "transition-colors hover:bg-accent/50 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className
      )}
    >
      <Search className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{placeholder}</span>
      {shortcut && (
        <kbd className="ml-auto rounded-md border border-border px-1.5 text-xs">
          {shortcut}
        </kbd>
      )}
    </button>
  )
}
