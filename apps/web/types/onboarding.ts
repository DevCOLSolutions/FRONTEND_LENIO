export interface CompleteOnboardingPayload {
  firstName: string
  lastName: string
  country: string
  password?: string
}

export interface CreateWorkspacePayload {
  type: 1 | 2 // 1: Personal, 2: Institutional
  name?: string
  institutionName?: string
  country: string
  timezone: string
  currency: string
  paletteId?: string
  iconId?: string
}

export interface AreaOption {
  code: string
  name: string
  description: string
  color: string
  icon: string
  documentCount: number
}

export interface CurricularCatalogItem {
  areaCode: string
  documentName: string
  storageKey: string
  estimatedSizeBytes: number
  description: string
  color: string
  icon: string
  country?: string
}

export interface ProvisionCurricularPoliciesPayload {
  areaCodes: string[]
}

export interface CreateFirstClassPayload {
  name: string
  color?: string
  icon?: string
  description?: string
}

export interface OnboardingFormData {
  // Paso 1: Perfil
  firstName: string
  lastName: string
  password?: string

  // Configuración base
  workspaceType: 1 | 2
  workspaceName: string
  country: string
  timezone: string
  currency: string

  // Workspace Creado
  createdWorkspacePublicId?: string
  createdWorkspaceNanoId?: string

  /** Año escolar creado en el onboarding (nombre), o `academicYearSkipped` si decidió omitirlo. */
  academicYearName?: string
  academicYearSkipped: boolean

  /** Espacio al que se unió por invitación antes del onboarding: el recorrido termina ahí. */
  joinedWorkspaceNanoId?: string

  // Paso 2: Currículo
  selectedAreaCodes: string[]
  selectedAreaNames: string[]
  areasSkipped: boolean

  // Paso 3: Primera Clase
  className: string
  classGradeLevel: string
  classColor: string
  classIcon: string
  classDescription: string
  skipClass: boolean
}
