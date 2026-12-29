"use client"

import { Loader2, RotateCw, X } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { useInviteTeachers } from "@/hooks/academic/use-school-teachers"
import { useRevokeWorkspaceInvitation } from "@/hooks/teams/use-teams"
import type { SchoolTeacher } from "@/lib/academic/school-teachers"
import { getApiErrorMessage } from "@/lib/api/translator"

/** Reenviar o cancelar la invitación de quien aún no acepta. */
export function InvitationActions({ teacher }: { teacher: SchoolTeacher }) {
    const invite = useInviteTeachers()
    const revoke = useRevokeWorkspaceInvitation()
    const isBusy = invite.isPending || revoke.isPending

    const resend = async () => {
        try {
            const { emailsSent } = await invite.mutateAsync({ emails: [teacher.email], role: teacher.role === "Admin" ? "Admin" : "Member", resend: true })
            if (emailsSent) sileo.success({ title: "Invitación enviada de nuevo", description: `${teacher.email} tiene 7 días para aceptar.` })
            else sileo.warning({ title: "No salió el correo", description: "Inténtalo de nuevo en unos minutos." })
        } catch (err) {
            sileo.error({ title: "No pudimos reenviar la invitación", description: getApiErrorMessage(err) })
        }
    }

    return (
        <span className="flex shrink-0 items-center gap-1">
            <Button type="button" variant="ghost" size="sm" onClick={resend} disabled={isBusy} aria-label={`Reenviar la invitación a ${teacher.email}`}>
                {invite.isPending ? <Loader2 className="size-4 animate-spin" /> : <RotateCw className="size-4" />}
                Reenviar
            </Button>
            <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => revoke.mutate(teacher.id)}
                disabled={isBusy}
                title="Cancelar la invitación"
                aria-label={`Cancelar la invitación a ${teacher.email}`}
            >
                {revoke.isPending ? <Loader2 className="size-4 animate-spin" /> : <X className="size-4" />}
            </Button>
        </span>
    )
}
