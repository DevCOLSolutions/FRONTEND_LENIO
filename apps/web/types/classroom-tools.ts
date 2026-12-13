/**
 * Tipos y contratos para las herramientas de clase (CETI OS / Lenio):
 * - Generador de grupos aleatorios
 * - Ruleta / Selector aleatorio de participación
 */

export interface GenerateRandomGroupsRequest {
    groupCount?: number | null
    groupSize?: number | null
    balanceByGender?: boolean
    balanceByPerformance?: boolean
    incompatibleStudentPairs?: string[][]
    excludedStudentIds?: string[]
    pickRandomLeaderPerGroup?: boolean
}

export interface RandomGroupMemberDto {
    studentId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode?: string | null
    profilePictureUrl?: string | null
    gender?: string | null
    performanceScore?: number | null
}

export interface SelectedGroupLeaderDto {
    studentId: string
    fullName: string
    profilePictureUrl?: string | null
}

export interface RandomGroupDto {
    groupNumber: number
    groupName: string
    colorHex?: string
    members: RandomGroupMemberDto[]
    selectedLeader?: SelectedGroupLeaderDto | null
}

export interface RandomGroupsResponse {
    totalStudents: number
    groupCount: number
    groups: RandomGroupDto[]
}

export interface PickGroupStudentRequest {
    studentPublicIds: string[]
}

export interface RouletteRequest {
    excludedStudentIds?: string[]
    onlyPresent?: boolean
    attendanceDate?: string // YYYY-MM-DD
}

export interface RouletteCandidate {
    studentId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode?: string | null
    profilePictureUrl?: string | null
    gender?: string | null
}

export interface RouletteResponse {
    selectedStudent: RouletteCandidate
    eligibleCount: number
    totalClassStudents: number
    allCandidates: RouletteCandidate[]
}
