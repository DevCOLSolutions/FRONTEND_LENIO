import { describe, expect, it } from "vitest"
import {
    INITIAL_WORKSPACE_WIZARD_STATE,
    WORKSPACE_WIZARD_STEPS,
    buildWorkspacePayload,
    firstInvalidStep,
    addInvitee,
    suggestedSlug,
    timezoneForCountry,
    validateWizardStep,
    type WorkspaceWizardState,
} from "./workspace-wizard"
import { educationalLevelFor } from "./workspace-wizard-data"

const base = (patch: Partial<WorkspaceWizardState> = {}): WorkspaceWizardState => ({ ...INITIAL_WORKSPACE_WIZARD_STATE, ...patch })

describe("pasos del asistente", () => {
    it("el personal tiene 4 pasos y el institucional 5, y los dos terminan en revisar", () => {
        expect(WORKSPACE_WIZARD_STEPS.Personal.map((s) => s.id)).toEqual(["data", "identity", "members", "review"])
        expect(WORKSPACE_WIZARD_STEPS.Institutional.map((s) => s.id)).toEqual(["institution", "location", "identity", "members", "review"])
    })

    it("el color por defecto es Salvia", () => {
        expect(INITIAL_WORKSPACE_WIZARD_STATE.paletteId).toBe("sage")
    })
})

describe("validateWizardStep", () => {
    it("el paso personal pide el nombre", () => {
        expect(validateWizardStep("Personal", "data", base())).toHaveProperty("name")
        expect(validateWizardStep("Personal", "data", base({ name: "Mi espacio" }))).toEqual({})
    })

    it("rechaza un nombre de más de 100 caracteres", () => {
        expect(validateWizardStep("Personal", "data", base({ name: "a".repeat(101) }))).toHaveProperty("name")
    })

    it("el personal no pide nada de lo institucional", () => {
        const errors = validateWizardStep("Personal", "data", base({ name: "Mi espacio" }))
        expect(errors).not.toHaveProperty("institutionName")
        expect(errors).not.toHaveProperty("contactEmail")
    })

    it("el paso de institución pide nombre del espacio y de la institución", () => {
        const errors = validateWizardStep("Institutional", "institution", base())
        expect(errors).toHaveProperty("name")
        expect(errors).toHaveProperty("institutionName")
        expect(validateWizardStep("Institutional", "institution", base({ name: "Sede norte", institutionName: "Colegio Lenio" }))).toEqual({})
    })

    it("valida el enlace y el correo en el paso de ubicación", () => {
        expect(validateWizardStep("Institutional", "location", base({ slug: "Mi Colegio" }))).toHaveProperty("slug")
        expect(validateWizardStep("Institutional", "location", base({ contactEmail: "no-es-correo" }))).toHaveProperty("contactEmail")
        expect(validateWizardStep("Institutional", "location", base({ slug: "mi-colegio", contactEmail: "a@b.co" }))).toEqual({})
    })

    it("los pasos de color y revisión no tienen campos que validar", () => {
        expect(validateWizardStep("Personal", "identity", base())).toEqual({})
        expect(validateWizardStep("Institutional", "review", base())).toEqual({})
    })
})

describe("firstInvalidStep", () => {
    it("devuelve el primer paso con errores", () => {
        expect(firstInvalidStep("Institutional", base({ name: "Sede" }))).toBe("institution")
        expect(firstInvalidStep("Institutional", base({ name: "Sede", institutionName: "Colegio", contactEmail: "mal" }))).toBe("location")
    })

    it("devuelve null cuando todo está bien", () => {
        expect(firstInvalidStep("Personal", base({ name: "Mi espacio" }))).toBeNull()
    })
})

describe("buildWorkspacePayload", () => {
    it("el personal manda solo lo suyo, con color e ícono", () => {
        const payload = buildWorkspacePayload("Personal", base({ name: "  Mi espacio  ", paletteId: "navy", iconId: "lucide-star" }))
        expect(payload).toMatchObject({ type: "Personal", name: "Mi espacio", country: "CO", paletteId: "navy", iconId: "lucide-star" })
        expect(payload).not.toHaveProperty("institutionName")
        expect(payload).not.toHaveProperty("institutionType")
    })

    it("el institucional suma sus datos y omite los opcionales vacíos", () => {
        const payload = buildWorkspacePayload("Institutional", base({ name: "Sede", institutionName: "Colegio", slug: "colegio", website: " " }))
        expect(payload).toMatchObject({ type: "Institutional", institutionName: "Colegio", slug: "colegio", institutionType: "Colegio Privado", educationalLevel: "K12" })
        expect(payload).not.toHaveProperty("website")
        expect(payload).not.toHaveProperty("contactEmail")
    })
})

describe("addInvitee", () => {
    it("agrega el correo en minúsculas y sin espacios", () => {
        expect(addInvitee([], "  Ana@Colegio.EDU ", "Member").list).toEqual([{ email: "ana@colegio.edu", role: "Member" }])
    })

    it("rechaza vacíos, correos mal escritos y repetidos", () => {
        expect(addInvitee([], "  ", "Member").error).toBeDefined()
        expect(addInvitee([], "no-es-correo", "Member").error).toBeDefined()
        const list = [{ email: "ana@colegio.edu", role: "Member" as const }]
        const dup = addInvitee(list, "ANA@colegio.edu", "Admin")
        expect(dup.error).toBeDefined()
        expect(dup.list).toBe(list)
    })

    it("los dos tipos tienen un paso de miembros justo antes de revisar", () => {
        for (const kind of ["Personal", "Institutional"] as const) {
            const ids = WORKSPACE_WIZARD_STEPS[kind].map((s) => s.id)
            expect(ids[ids.length - 2]).toBe("members")
        }
    })
})

describe("ayudas", () => {
    it("sugiere el enlace desde el nombre y, si no hay, desde la institución", () => {
        expect(suggestedSlug({ name: "Colegio Lenio", institutionName: "" })).toBe("colegio-lenio")
        expect(suggestedSlug({ name: "", institutionName: "Instituto Ñandú" })).toBe("instituto-nandu")
    })

    it("conoce la zona horaria de un país", () => {
        expect(timezoneForCountry("MX")).toBe("America/Mexico_City")
        expect(timezoneForCountry("ZZ")).toBeUndefined()
    })
})

describe("clasificación de la institución", ()=>{
    it("sale del tipo de institución, sin preguntarla", () => {
        expect(educationalLevelFor("Colegio Privado")).toBe("K12")
        expect(educationalLevelFor("Universidad")).toBe("HigherEducation")
        expect(educationalLevelFor("Instituto Técnico")).toBe("TechnicalBootcamp")
        expect(educationalLevelFor("Otro")).toBe("Other")
    })
})
