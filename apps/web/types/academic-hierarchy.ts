export type EducationalStage =
    | "EarlyChildhood"
    | "Preschool"
    | "Primary"
    | "Secondary"
    | "HighSchool"
    | "Middle"
    | "HigherEducation"
    | "Higher"
    | "Other"

export interface AcademicGrade {
    id: string
    name: string
    shortCode?: string
    stage: EducationalStage
    order: number
    description?: string | null
    isActive?: boolean
    coursesCount?: number
}

export interface CreateAcademicGradePayload {
    name: string
    shortCode?: string
    stage: EducationalStage
    order: number
    description?: string
}

export interface UpdateAcademicGradePayload {
    name: string
    shortCode?: string
    stage: EducationalStage
    order: number
    description?: string | null
    isActive?: boolean
}

export interface EnrolledCourseStudent {
    id?: string
    studentPublicId: string
    firstName: string
    lastName: string
    fullName: string
    studentCode: string
    email?: string | null
    enrollmentPublicId: string
    enrollmentDate?: string | null
    enrollmentNumber?: string | null
    status: string
    observations?: string | null
    documentType?: StudentDocumentType | string | number
    documentNumber?: string | null
    isActive?: boolean
}

export interface CourseGroup {
    id: string
    publicId?: string
    academicGradeId: string
    academicGradeName?: string
    academicYear: number
    name: string
    shortCode?: string
    shift?: string
    classroom?: string
    directorTeacherId?: string
    directorTeacherName?: string
    /** A quién eligieron, si aún no acepta la invitación al colegio. */
    directorInvitationId?: string | null
    capacity?: number
    enrolledStudentsCount?: number
    subjectsCount?: number
    weeklyHoursTotal?: number
    isActive?: boolean
    enrolledStudents?: EnrolledCourseStudent[]
}

export interface CreateCourseGroupPayload {
    academicGradePublicId: string
    academicYear: number
    academicYearPublicId?: string
    name: string
    shortCode?: string
    shift?: string
    classroom?: string
    directorTeacherId?: string
    capacity?: number
}

export interface UpdateCourseGroupPayload {
    name: string
    shortCode?: string | null
    shift?: string | null
    classroom?: string | null
    directorTeacherId?: string | null
    /** Vacío: sin límite. */
    capacity?: number | null
    isActive?: boolean
}

export type StudentDocumentType =
    | "TarjetaIdentidad"
    | "CedulaCiudadania"
    | "RegistroCivil"
    | "CedulaExtranjeria"
    | "Pasaporte"
    | "PEP"
    | "Other"
    | "None"

export type { NextStudentCodeData, NextStudentCodeResponse, UpdateStudentCodeSettingsRequest, Student } from "./student"

export interface PagedResult<T> {
    items: T[]
    pageNumber: number
    pageSize: number
    totalCount: number
    totalPages: number
    hasPreviousPage: boolean
    hasNextPage: boolean
    nextStudentCode?: string
}

export type StudentYearEnrollmentStatus =
    | "Active"
    | "Withdrawn"
    | "Transferred"
    | "Graduated"
    | "Suspended"
    | "all"

export interface StudentDirectoryItem {
    id: string
    workspaceId?: string
    firstName: string
    middleName?: string | null
    lastName: string
    secondSurname?: string | null
    fullName?: string
    studentCode?: string
    email?: string
    documentType?: StudentDocumentType | string | number
    documentNumber?: string
    documentIssueLocation?: string | null
    documentIssueDate?: string | null
    birthDate?: string
    birthLocation?: string | null
    gender?: string
    nationality?: string | null
    bloodType?: string
    rhFactor?: string | null
    address?: string | null
    city?: string | null
    neighborhood?: string | null
    stratum?: number | null
    residenceZone?: string | null
    zone?: string | null
    fatherName?: string | null
    fatherDocumentType?: StudentDocumentType | string | number
    fatherDocumentNumber?: string | null
    fatherPhone?: string | null
    fatherEmail?: string | null
    fatherAddress?: string | null
    fatherOccupation?: string | null
    motherName?: string | null
    motherDocumentType?: StudentDocumentType | string | number
    motherDocumentNumber?: string | null
    motherPhone?: string | null
    motherEmail?: string | null
    motherAddress?: string | null
    motherOccupation?: string | null
    guardianName?: string
    guardianRelationship?: string
    guardianDocumentType?: StudentDocumentType | string | number
    guardianDocumentNumber?: string | null
    guardianPhone?: string
    guardianEmail?: string
    guardianAddress?: string | null
    guardianOccupation?: string | null
    emergencyContactName?: string | null
    emergencyContactPhone?: string | null
    emergencyContactRelationship?: string | null
    secondaryEmergencyContactName?: string | null
    secondaryEmergencyContactPhone?: string | null
    secondaryEmergencyContactRelationship?: string | null
    healthProvider?: string | null
    eps?: string | null
    healthAffiliationRegime?: string | null
    affiliationRegime?: string | null
    disabilityType?: string | null
    hasPiar?: boolean
    medicalNotes?: string
    simatCode?: string | null
    generalObservations?: string | null
    isActive?: boolean
    createdAtUtc?: string
    lastModifiedAtUtc?: string | null
    profilePictureUrl?: string | null
    currentCourseId?: string
    currentCourseName?: string
    currentGradeName?: string
    academicGradeName?: string
    academicYear?: number
    enrollmentStatus?: string
    yearEnrollmentStatus?: string
    enrollmentDate?: string
    enrollmentNumber?: string
    withdrawalDate?: string | null
    withdrawalReason?: string | null
}

export interface RegisterStudentPayload {
    firstName: string
    middleName?: string
    lastName: string
    secondSurname?: string
    studentCode?: string
    documentType?: StudentDocumentType
    documentNumber?: string
    documentIssueLocation?: string
    documentIssueDate?: string
    birthDate?: string
    birthLocation?: string
    gender?: string
    nationality?: string
    bloodType?: string
    rhFactor?: string
    email?: string
    address?: string
    city?: string
    neighborhood?: string
    stratum?: number
    residenceZone?: string
    zone?: string
    fatherName?: string
    fatherDocumentType?: StudentDocumentType
    fatherDocumentNumber?: string
    fatherPhone?: string
    fatherEmail?: string
    fatherAddress?: string
    fatherOccupation?: string
    motherName?: string
    motherDocumentType?: StudentDocumentType
    motherDocumentNumber?: string
    motherPhone?: string
    motherEmail?: string
    motherAddress?: string
    motherOccupation?: string
    guardianName?: string
    guardianRelationship?: string
    guardianDocumentType?: StudentDocumentType
    guardianDocumentNumber?: string
    guardianPhone?: string
    guardianEmail?: string
    guardianAddress?: string
    guardianOccupation?: string
    emergencyContactName?: string
    emergencyContactPhone?: string
    emergencyContactRelationship?: string
    secondaryEmergencyContactName?: string
    secondaryEmergencyContactPhone?: string
    secondaryEmergencyContactRelationship?: string
    healthProvider?: string
    eps?: string
    healthAffiliationRegime?: string
    affiliationRegime?: string
    disabilityType?: string
    hasPiar?: boolean
    medicalNotes?: string
    simatCode?: string
    generalObservations?: string
    validateConsecutive?: boolean
    courseGroupPublicId?: string
    enrollmentDate?: string
    enrollmentNumber?: string
}

export interface UpdateStudentPayload {
    firstName: string
    middleName?: string
    lastName: string
    secondSurname?: string
    studentCode?: string
    documentType?: StudentDocumentType
    documentNumber?: string
    documentIssueLocation?: string
    documentIssueDate?: string
    birthDate?: string
    birthLocation?: string
    gender?: string
    nationality?: string
    bloodType?: string
    rhFactor?: string
    email?: string
    address?: string
    city?: string
    neighborhood?: string
    stratum?: number
    residenceZone?: string
    fatherName?: string
    fatherDocumentType?: StudentDocumentType
    fatherDocumentNumber?: string
    fatherPhone?: string
    fatherEmail?: string
    fatherOccupation?: string
    motherName?: string
    motherDocumentType?: StudentDocumentType
    motherDocumentNumber?: string
    motherPhone?: string
    motherEmail?: string
    motherOccupation?: string
    guardianName?: string
    guardianRelationship?: string
    guardianDocumentType?: StudentDocumentType
    guardianDocumentNumber?: string
    guardianPhone?: string
    guardianEmail?: string
    guardianAddress?: string
    guardianOccupation?: string
    emergencyContactName?: string
    emergencyContactPhone?: string
    emergencyContactRelationship?: string
    secondaryEmergencyContactName?: string
    secondaryEmergencyContactPhone?: string
    secondaryEmergencyContactRelationship?: string
    healthProvider?: string
    healthAffiliationRegime?: string
    disabilityType?: string
    hasPiar?: boolean
    medicalNotes?: string
    simatCode?: string
    generalObservations?: string
    isActive?: boolean
}

export interface WithdrawStudentPayload {
    academicYearPublicId?: string
    withdrawalReason: string
    withdrawalDate?: string
}

export interface TransferStudentPayload {
    targetCourseGroupPublicId: string
    transferReason?: string
}

export interface EnrollStudentInAcademicYearPayload {
    courseGroupPublicId: string
    enrollmentDate?: string
    enrollmentNumber?: string
    observations?: string
}
export interface StudentAcademicPlacementResponse {
    enrollmentPublicId: string
    studentPublicId: string
    studentFullName: string
    studentCode?: string | null
    academicGradePublicId: string
    academicGradeName: string
    courseGroupPublicId: string
    courseGroupName: string
    academicYear: number
    enrollmentDate: string
    enrollmentNumber?: string | null
    status: string
    observations?: string | null
    createdAtUtc: string
    lastModifiedAtUtc?: string | null
}

export interface RegisterStudentPayload {
    firstName: string
    lastName: string
    studentCode?: string
    documentType?: StudentDocumentType
    documentNumber?: string
    birthDate?: string
    gender?: string
    email?: string
    address?: string
    city?: string
    guardianName?: string
    guardianPhone?: string
    guardianEmail?: string
    guardianRelationship?: string
    emergencyContactName?: string
    emergencyContactPhone?: string
    medicalNotes?: string
    bloodType?: string
    generalObservations?: string
}

export interface StudentEnrollmentItem {
    studentPublicId: string
    enrollmentDate?: string
    enrollmentNumber?: string
    observations?: string
}

export interface EnrollBatchPayload {
    students: StudentEnrollmentItem[]
}

export interface BulkCreateAcademicGradesPayload {
    grades: CreateAcademicGradePayload[]
}

export interface BulkCreateCourseGroupsPayload {
    academicYear: number
    courses: CreateCourseGroupPayload[]
}

export interface BulkCreateGradeCoursesItem {
    name: string
    shortCode?: string
    shift?: string
    classroom?: string
    capacity?: number
    directorTeacherId?: string
}

export interface BulkCreateGradeCoursesPayload {
    academicYear: number
    courses: BulkCreateGradeCoursesItem[]
}

