"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { Loader2, Mail, UserPlus, X } from "lucide-react"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useWorkspaceInvitations, useWorkspaceMembers, useRevokeWorkspaceInvitation } from "@/hooks/teams/use-teams"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { InviteMemberPopover } from "@/components/application/workspace/invite-member-popover"
import { SettingsCard } from "./settings-block"

const ROLE_LABEL: Record<string, string> = { owner: "Propietario", admin: "Administrador", member: "Miembro" }
const roleLabel = (role?: string) => ROLE_LABEL[(role ?? "").toLowerCase()] ?? role ?? "Miembro"

const initials = (name: string) =>
    name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]!.toUpperCase())
        .join("")

/** Personas con acceso al espacio, invitaciones pendientes y la opción de invitar. */
export function MembersBlock() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const isInstitutional = useIsInstitutionalWorkspace()
    const { data: members = [], isLoading } = useWorkspaceMembers()
    const { data: invitations = [] } = useWorkspaceInvitations()
    const revoke = useRevokeWorkspaceInvitation()

    const pending = invitations.filter((i) => i.status?.toLowerCase() === "pending")

    return (
        <div className="space-y-4">
            <SettingsCard
                title={`Miembros${members.length ? ` · ${members.length}` : ""}`}
                status={
                    <InviteMemberPopover align="end">
                        <Button type="button" className="h-10 gap-2 text-sm">
                            <UserPlus className="size-4" />
                            Invitar
                        </Button>
                    </InviteMemberPopover>
                }
            >
                {isLoading ? (
                    <Skeleton className="h-20 rounded-lg" />
                ) : members.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Aún no hay otras personas en este espacio.</p>
                ) : (
                    <ul className="-my-1 divide-y divide-border">
                        {members.map((member) => (
                            <li key={member.userId} className="flex items-center gap-3 py-3">
                                <Avatar className="size-9">
                                    <AvatarFallback>{initials(member.fullName || member.email)}</AvatarFallback>
                                </Avatar>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-foreground">{member.fullName || member.email}</p>
                                    <p className="truncate text-sm text-muted-foreground">{member.email}</p>
                                </div>
                                <Badge variant="secondary">{roleLabel(member.role)}</Badge>
                            </li>
                        ))}
                    </ul>
                )}
            </SettingsCard>

            {pending.length > 0 && (
                <SettingsCard title={`Invitaciones pendientes · ${pending.length}`}>
                    <ul className="-my-1 divide-y divide-border">
                        {pending.map((invitation) => (
                            <li key={invitation.publicId} className="flex items-center gap-3 py-3">
                                <span className="flex size-9 items-center justify-center rounded-full bg-muted text-muted-foreground">
                                    <Mail className="size-4" />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="truncate text-sm font-medium text-foreground">{invitation.email}</p>
                                    <p className="text-sm text-muted-foreground">{roleLabel(invitation.role)}</p>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    aria-label={`Cancelar la invitación a ${invitation.email}`}
                                    onClick={() => revoke.mutate(invitation.publicId)}
                                    disabled={revoke.isPending}
                                >
                                    {revoke.isPending && revoke.variables === invitation.publicId ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
                                </Button>
                            </li>
                        ))}
                    </ul>
                </SettingsCard>
            )}

            {isInstitutional && (
                <p className="text-sm text-muted-foreground">
                    Los cargos, áreas y equipos de la institución se gestionan en{" "}
                    <Link href={`/w/${nanoId}/academic/members`} className="font-medium text-foreground underline underline-offset-4">
                        Académico
                    </Link>
                    .
                </p>
            )}
        </div>
    )
}
