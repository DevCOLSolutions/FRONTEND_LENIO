import { useMemo } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useActiveWorkspaceId } from "@/hooks/quality/use-quality"
import { useWorkspaceInvitations, useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { schoolTeachers } from "@/lib/academic/school-teachers"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { useWorkspaceStore } from "@/store/workspace-store"

const DEFAULT_SEATS = 50

/** A quién se le pueden asignar clases y cursos: los miembros y quienes aún no aceptan la invitación. */
export function useSchoolTeachers() {
    const members = useWorkspaceMembers()
    const invitations = useWorkspaceInvitations()
    const maxSeats = useWorkspaceStore((s) => s.active?.maxSeats) || DEFAULT_SEATS
    const teachers = useMemo(() => schoolTeachers(members.data ?? [], invitations.data ?? []), [members.data, invitations.data])
    const taken = teachers.filter((t) => t.status !== "expired").length
    return {
        teachers,
        isLoading: members.isLoading || invitations.isLoading,
        seats: { max: maxSeats, taken, free: Math.max(0, maxSeats - taken) },
    }
}

export interface InviteTeachersResult {
    invited: string[]
    alreadyMembers: string[]
    alreadyInvited: string[]
    emailsSent: boolean
}

export function useInviteTeachers() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (body: { emails: string[]; role: "Admin" | "Member"; resend?: boolean }) =>
            apiClient.post<InviteTeachersResult>("/academic-structure/teacher-invitations", body, { workspaceId }),
        // El espacio activo se guarda con su identificador público o con el corto: renovamos ambos.
        onSuccess: () => queryClient.invalidateQueries({ queryKey: [queryKeys.workspaces.invitations(undefined)[0]] }),
    })
}

/** `teacherId` vacío deja el curso sin director. */
export function useAssignCourseDirectors() {
    const queryClient = useQueryClient()
    const workspaceId = useActiveWorkspaceId()
    return useMutation({
        mutationFn: (courses: { courseId: string; teacherId: string | null }[]) =>
            apiClient.put<void>("/academic-structure/course-directors", { courses }, { workspaceId }),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["course-groups"] }),
    })
}
