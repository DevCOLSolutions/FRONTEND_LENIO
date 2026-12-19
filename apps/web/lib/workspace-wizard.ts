import type { CreateWorkspacePayload } from "@/hooks/workspace/use-create-workspace"
import { DEFAULT_WORKSPACE_PALETTE_ID } from "@/lib/palette"
import { DEFAULT_WORKSPACE_ICON_ID } from "@/lib/icon-catalog/workspace-icon-catalog"
import { COUNTRIES, generateSlug } from "@/lib/workspace-wizard-data"
import type { EducationalLevel } from "@/hooks/workspace/use-create-workspace"

export type WorkspaceWizardKind = "Personal" | "Institutional"
export type WorkspaceWizardStepId = "data" | "institution" | "location" | "identity" | "members" | "review"

export type InviteRole = "Member" | "Admin"

/** Una persona que se invitará al espacio apenas se cree. */
export interface WizardInvitee {
    email: string
    role: InviteRole
}

export interface WorkspaceWizardState {
    name: string
    institutionName: string
    slug: string
    isSlugTouched: boolean
    country: string
    timezone: string
    institutionType: string
    educationalLevel: EducationalLevel
    contactEmail: string
    website: string
    description: string
    paletteId: string
    iconId: string
    members: WizardInvitee[]
}

export const INITIAL_WORKSPACE_WIZARD_STATE: WorkspaceWizardState = {
    name: "",
    institutionName: "",
    slug: "",
    isSlugTouched: false,
    country: "CO",
    timezone: "America/Bogota",
    institutionType: "Colegio Privado",
    educationalLevel: "K12",
    contactEmail: "",
    website: "",
    description: "",
    paletteId: DEFAULT_WORKSPACE_PALETTE_ID,
    iconId: DEFAULT_WORKSPACE_ICON_ID,
    members: [],
}

/** Pasos del asistente según el tipo de espacio. El tipo ya se eligió antes de abrirlo (en «Nuevo espacio»). */
export const WORKSPACE_WIZARD_STEPS: Record<WorkspaceWizardKind, { id: WorkspaceWizardStepId; title: string }[]> = {
    Personal: [
        { id: "data", title: "Tu espacio" },
        { id: "identity", title: "Color e ícono" },
        { id: "members", title: "Agregar miembros" },
        { id: "review", title: "Revisar y crear" },
    ],
    Institutional: [
        { id: "institution", title: "Tu institución" },
        { id: "location", title: "Ubicación y contacto" },
        { id: "identity", title: "Color e ícono" },
        { id: "members", title: "Agregar miembros" },
        { id: "review", title: "Revisar y crear" },
    ],
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Errores de los campos de un paso, por nombre de campo. Vacío = se puede continuar. */
export function validateWizardStep(kind: WorkspaceWizardKind, step: WorkspaceWizardStepId, state: WorkspaceWizardState): Record<string, string> {
    const errors: Record<string, string> = {}
    const needsName = step === "data" || (kind === "Institutional" && step === "institution")

    if (needsName) {
        const name = state.name.trim()
        if (!name) errors.name = "El nombre del espacio es obligatorio."
        else if (name.length > 100) errors.name = "El nombre no puede superar los 100 caracteres."
    }

    if (kind === "Institutional" && step === "institution") {
        const institution = state.institutionName.trim()
        if (!institution) errors.institutionName = "El nombre de la institución es obligatorio."
        else if (institution.length > 150) errors.institutionName = "El nombre institucional no puede superar los 150 caracteres."
    }

    if (step === "data" || (kind === "Institutional" && step === "location")) {
        if (!state.country) errors.country = "El país es obligatorio."
        if (!state.timezone) errors.timezone = "La zona horaria es obligatoria."
    }

    if (kind === "Institutional" && step === "location") {
        if (state.slug && !/^[a-z0-9-]+$/.test(state.slug)) errors.slug = "El enlace solo puede contener letras minúsculas, números y guiones."
        if (state.contactEmail && !EMAIL.test(state.contactEmail)) errors.contactEmail = "Ingresa un correo electrónico válido."
    }

    return errors
}

/** Todos los pasos con campos, para revisar antes de crear. Devuelve el primero con errores, o null si todo está bien. */
export function firstInvalidStep(kind: WorkspaceWizardKind, state: WorkspaceWizardState): WorkspaceWizardStepId | null {
    for (const { id } of WORKSPACE_WIZARD_STEPS[kind]) {
        if (Object.keys(validateWizardStep(kind, id, state)).length > 0) return id
    }
    return null
}

/** Enlace sugerido a partir del nombre del espacio o, si no hay, de la institución. */
export function suggestedSlug(state: Pick<WorkspaceWizardState, "name" | "institutionName">): string {
    return generateSlug(state.name || state.institutionName)
}

/** La zona horaria típica del país elegido, si se conoce. */
export function timezoneForCountry(code: string): string | undefined {
    return COUNTRIES.find((c) => c.code === code)?.timezone
}

export function buildWorkspacePayload(kind: WorkspaceWizardKind, state: WorkspaceWizardState): CreateWorkspacePayload {
    const payload: CreateWorkspacePayload = {
        type: kind,
        name: state.name.trim(),
        country: state.country.trim().toUpperCase(),
        timezone: state.timezone.trim(),
        currency: "USD",
        language: "es",
        paletteId: state.paletteId,
        iconId: state.iconId,
    }

    if (kind === "Institutional") {
        payload.institutionName = state.institutionName.trim()
        if (state.slug.trim()) payload.slug = state.slug.trim()
        if (state.institutionType) payload.institutionType = state.institutionType
        if (state.educationalLevel) payload.educationalLevel = state.educationalLevel
        if (state.contactEmail.trim()) payload.contactEmail = state.contactEmail.trim()
        if (state.website.trim()) payload.website = state.website.trim()
        if (state.description.trim()) payload.description = state.description.trim()
    }

    return payload
}

/** Suma una persona a la lista de invitados. Devuelve la lista nueva, o el motivo si no se pudo agregar. */
export function addInvitee(list: WizardInvitee[], emailRaw: string, role: InviteRole): { list: WizardInvitee[]; error?: string } {
    const email = emailRaw.trim().toLowerCase()
    if (!email) return { list, error: "Escribe un correo." }
    if (!EMAIL.test(email)) return { list, error: "Ingresa un correo electrónico válido." }
    if (list.some((m) => m.email === email)) return { list, error: "Ya agregaste ese correo." }
    return { list: [...list, { email, role }] }
}
