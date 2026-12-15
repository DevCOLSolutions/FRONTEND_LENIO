"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useInviteWorkspaceMember } from "@/hooks/teams/use-teams"

type InviteRole = "Member" | "Admin"

/** Pequeño formulario desplegable (correo y rol) para invitar a alguien al espacio. El botón que lo abre lo pone quien lo usa. */
export function InviteMemberPopover({ children, align = "start" }: { children: React.ReactNode; align?: "start" | "center" | "end" }) {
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
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent align={align} className="w-80">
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
