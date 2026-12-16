"use client"

import Image from "next/image"
import Link from "next/link"
import { useParams } from "next/navigation"
import { PanelLeftClose, PanelLeftOpen, Settings } from "lucide-react"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { useWorkspaceNav } from "@/components/application/sidebar/workspace-nav"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useAuthStore } from "@/store/auth-store"
import { useContextPanelStore } from "@/store/context-panel-store"

const VISIBLE_MEMBERS = 3
/** Todos los iconos de esta barra comparten tamaño. */
const ICON = "size-[18px]"
/** El botón de abrir y cerrar el panel es el más importante de la barra: va un poco más grande. */
const TOGGLE_ICON = "size-5"

function initialsOf(name?: string) {
  return (name ?? "").trim().charAt(0).toUpperCase() || "?"
}

/** Acceso rápido al espacio, arriba a la izquierda de la portada: abrir o cerrar el panel lateral, miembros y ajustes. */
export function WorkspaceQuickBar() {
  const params = useParams()
  const nanoId = params?.nanoId as string
  const isInstitutional = useIsInstitutionalWorkspace()
  const userName = useAuthStore((s) => s.user?.name)
  const { data: members } = useWorkspaceMembers()
  const { activeModule } = useWorkspaceNav()
  const panelOpen = useContextPanelStore((s) => s.open)
  const togglePanel = useContextPanelStore((s) => s.toggle)
  // Solo se ofrece cuando el módulo tiene panel lateral (mismo criterio que el propio panel).
  const hasPanel = Boolean(activeModule) && (activeModule?.key === "agenda" || (activeModule?.links.length ?? 0) > 1)

  const list = members ?? []
  const shown = list.slice(0, VISIBLE_MEMBERS)
  const extra = Math.max(0, list.length - shown.length)
  // Los miembros y roles solo existen como sección en espacios institucionales; en los demás se va a ajustes.
  const membersHref = `/w/${nanoId}/settings${isInstitutional ? "/members" : ""}`

  return (
    <div className="absolute top-3 left-3 z-10 flex h-10 items-center gap-1 rounded-lg border border-border bg-background px-1 shadow-xs">
      {hasPanel && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="ghost" size="icon-sm" onClick={togglePanel} aria-label={panelOpen ? "Ocultar panel" : "Mostrar panel"} className="text-muted-foreground">
              {panelOpen ? <PanelLeftClose className={TOGGLE_ICON} /> : <PanelLeftOpen className={TOGGLE_ICON} />}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">{panelOpen ? "Ocultar panel" : "Mostrar panel"}</TooltipContent>
        </Tooltip>
      )}
      <Image src="/LogoLenioSVG.svg" alt="Lenio" width={24} height={24} className="mx-1.5 shrink-0" />
      <span aria-hidden="true" className="h-5 w-px bg-border" />
      <Tooltip>
        <TooltipTrigger asChild>
          <Link href={membersHref} aria-label="Miembros del espacio" className="flex items-center rounded-lg px-1.5 py-1 outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring">
            {shown.length > 0 ? (
              <AvatarGroup>
                {shown.map((m) => (
                  <Avatar key={m.userId} size="sm">
                    <AvatarFallback>{initialsOf(m.fullName || m.firstName)}</AvatarFallback>
                  </Avatar>
                ))}
                {extra > 0 && <AvatarGroupCount>+{extra}</AvatarGroupCount>}
              </AvatarGroup>
            ) : (
              <Avatar size="sm">
                <AvatarFallback>{initialsOf(userName)}</AvatarFallback>
              </Avatar>
            )}
          </Link>
        </TooltipTrigger>
        <TooltipContent side="bottom">{list.length > 0 ? `${list.length} ${list.length === 1 ? "miembro" : "miembros"}` : "Miembros del espacio"}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button asChild variant="ghost" size="icon-sm" className="text-muted-foreground">
            <Link href={`/w/${nanoId}/settings`} aria-label="Ajustes del espacio">
              <Settings className={ICON} />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Ajustes del espacio</TooltipContent>
      </Tooltip>
    </div>
  )
}

