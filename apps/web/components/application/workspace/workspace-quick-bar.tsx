"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Settings, UserPlus } from "lucide-react"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { useInviteWorkspaceMember, useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useAuthStore } from "@/store/auth-store"

const VISIBLE_MEMBERS = 3
type InviteRole = "Member" | "Admin"

function initialsOf(name?: string) {
  return (name ?? "").trim().charAt(0).toUpperCase() || "?"
}

/** Acceso rápido al espacio, arriba a la izquierda de la portada: miembros, invitar y ajustes. */
export function WorkspaceQuickBar() {
  const params = useParams()
  const nanoId = params?.nanoId as string
  const isInstitutional = useIsInstitutionalWorkspace()
  const userName = useAuthStore((s) => s.user?.name)
  const { data: members } = useWorkspaceMembers()

  const list = members ?? []
  const shown = list.slice(0, VISIBLE_MEMBERS)
  const extra = Math.max(0, list.length - shown.length)
  // Los miembros y roles solo existen como sección en espacios institucionales; en los demás se va a ajustes.
  const membersHref = `/w/${nanoId}/settings${isInstitutional ? "/members" : ""}`

  return (
    <div className="absolute top-3 left-3 z-10 flex h-10 items-center gap-1 rounded-lg border border-border bg-background px-1 shadow-xs">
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

      <InvitePopover />

      <Tooltip>
        <TooltipTrigger asChild>
          <Button asChild variant="ghost" size="icon-sm" className="text-muted-foreground">
            <Link href={`/w/${nanoId}/settings`} aria-label="Ajustes del espacio">
              <Settings className="size-4" />
            </Link>
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">Ajustes del espacio</TooltipContent>
      </Tooltip>
    </div>
  )
}

/** Botón "Invitar" con un pequeño formulario desplegable: correo y rol. */
function InvitePopover() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<InviteRole>("Member")
  const invite = useInviteWorkspaceMember()

  const valid = /^\S+@\S+\.\S+$/.test(email.trim())

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || invite.isPending) return
    invite.mutate(
      { email: email.trim(), role },
      {
        onSuccess: () => {
          setEmail("")
          setRole("Member")
          setOpen(false)
        },
      }
    )
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="sm" className="text-primary">
          <UserPlus className="size-4" />
          Invitar
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <form onSubmit={submit} className="flex flex-col gap-3">
          <div>
            <p className="text-sm font-semibold text-foreground">Invitar al espacio</p>
            <p className="text-xs text-muted-foreground">Le llegará una invitación por correo.</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite-email" className="text-xs font-medium text-foreground">Correo</label>
            <Input id="invite-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nombre@correo.com" autoComplete="off" />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="invite-role" className="text-xs font-medium text-foreground">Rol</label>
            <Select value={role} onValueChange={(v) => setRole(v as InviteRole)}>
              <SelectTrigger id="invite-role" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Member">Miembro</SelectItem>
                <SelectItem value="Admin">Administrador</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" disabled={!valid || invite.isPending}>
            {invite.isPending ? "Enviando…" : "Enviar invitación"}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}
