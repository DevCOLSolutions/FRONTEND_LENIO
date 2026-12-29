import type { WorkspaceInvitation, WorkspaceMember } from "@/types/workspace"

export interface SchoolTeacher {
    /** El identificador del usuario o, si aún no acepta, el de su invitación. */
    id: string
    name: string
    email: string
    role: string
    status: "active" | "pending" | "expired"
}

const STATUS: Record<string, SchoolTeacher["status"] | undefined> = { pending: "pending", expired: "expired" }

/** Los miembros del colegio y, después, quienes tienen una invitación sin aceptar. */
export function schoolTeachers(members: WorkspaceMember[], invitations: WorkspaceInvitation[]): SchoolTeacher[] {
    const invited = invitations.flatMap((i) => {
        const status = STATUS[i.status?.toLowerCase()]
        return status ? [{ id: i.publicId, name: i.email, email: i.email, role: i.role, status }] : []
    })
    return [
        ...members.map((m) => ({ id: m.userId, name: m.fullName || m.email, email: m.email, role: m.role, status: "active" as const })),
        ...invited.sort((a, b) => a.email.localeCompare(b.email, "es")),
    ]
}

/** Para las listas: el nombre y, si hace falta, que aún no acepta. */
export const teacherLabel = (t: SchoolTeacher) => (t.status === "active" ? t.name : `${t.email} (pendiente)`)
