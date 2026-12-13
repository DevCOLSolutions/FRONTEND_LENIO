export type TeamRole = "Leader" | "Member"

export interface TeamMember {
    userId: string
    publicId?: string
    email: string
    firstName?: string
    lastName?: string
    fullName?: string
    role: TeamRole
    joinedAtUtc: string
}

export interface Team {
    publicId: string
    workspacePublicId: string
    name: string
    description?: string | null
    color?: string | null
    membersCount: number
    isMember: boolean
    myRole?: TeamRole | null
    createdAtUtc: string
    members?: TeamMember[]
}

export interface CreateTeamPayload {
    name: string
    description?: string
    color?: string
}

export interface UpdateTeamPayload {
    name: string
    description?: string
    color?: string
}

export interface AddTeamMembersPayload {
    userIds: string[]
    role?: TeamRole
}
