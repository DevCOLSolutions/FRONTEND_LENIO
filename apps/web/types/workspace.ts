import type { SchoolPosition } from "@/lib/academic/positions"
export type WorkspaceType =
    | "personal"
    | "collaborative"
    | "institutional"
    | "Personal"
    | "Collaborative"
    | "Institutional"

export interface WorkspaceMember {
    userId: string
    publicId?: string
    email: string
    firstName?: string
    lastName?: string
    fullName: string
    role: string
    joinedAtUtc: string
    /** Sus cargos en el colegio, además del rol en el espacio. */
    positions?: SchoolPosition[]
}

export interface WorkspaceInvitation {
    publicId: string
    email: string
    role: string
    status: string
    expiresAtUtc: string
    createdAtUtc: string
    invitedByUserId?: string
    workspaceName?: string
    workspaceType?: string
}

export interface Workspace {
    id?: string
    publicId?: string
    nanoId: string
    name: string
    slug?: string
    type: WorkspaceType
    status?: string
    paletteId?: string
    iconId?: string
    country?: string
    timezone?: string
    currency?: string
    language?: string
    educationalLevel?: string
    description?: string | null
    logoUrl?: string | null
    institutionName?: string | null
    institutionType?: string | null
    website?: string | null
    contactEmail?: string | null
    contactName?: string | null
    contactPhone?: string | null
    daneCode?: string | null
    nit?: string | null
    address?: string | null
    city?: string | null
    department?: string | null
    calendar?: string | null
    schedule?: string | null
    campus?: string | null
    educationalLevels?: string[] | null
    myRole?: string
    membersCount?: number
    createdAtUtc?: string
    subscriptionStatus?: string
    trialEndsAtUtc?: string | null
    trialDaysRemaining?: number | null
    maxSeats?: number
    completionPercentage?: number
    isProfileComplete?: boolean
    missingFields?: string[]
}

export interface WorkspaceDetailsResponse {
    workspace: Workspace
    members: WorkspaceMember[]
}