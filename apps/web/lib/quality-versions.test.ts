import { describe, expect, it } from "vitest"
import type { QualityDocument, QualityDocumentVersion, QualityVersionRule } from "@/types/quality"
import { decisionNote, removalOptions, updateLabel } from "./quality-documents"
import { ruleProblem, versionExample } from "./quality-versions"

const document = (data: Partial<QualityDocument>) => ({ currentVersion: null, pendingStatus: null, isRetired: false, ...data }) as QualityDocument
const ways = (data: Partial<QualityDocument>, canRemove = true) => removalOptions({ document: document(data), canRemove }).map((o) => o.value)

describe("versiones de un documento", () => {
    it("el botón principal dice lo que va a pasar", () => {
        const first = (needsApproval: boolean) => [{ changeKind: null, meaning: null, number: "1.0.0", needsApproval }]
        expect(updateLabel({ document: document({}), nextOptions: first(true) })).toBe("Pedir aprobación")
        expect(updateLabel({ document: document({}), nextOptions: first(false) })).toBe("Publicar")
        expect(updateLabel({ document: document({ pendingStatus: "Returned" }), nextOptions: first(true) })).toBe("Corregir y reenviar")
        expect(updateLabel({ document: document({ currentVersion: "4.5.0" }), nextOptions: [] })).toBe("Actualizar documento")
    })

    it("retirar es para lo que rigió; quitar, para lo que no debía estar", () => {
        expect(ways({})).toEqual(["remove"])
        expect(ways({ currentVersion: "1.0" })).toEqual(["retire", "remove"])
        expect(ways({ currentVersion: "1.0" }, false)).toEqual(["retire"])
        expect(ways({ currentVersion: "1.0", isRetired: true }, false)).toEqual([])
    })

    it("cuenta cómo empezó a regir cada versión", () => {
        const person = { userId: "u1", name: "Ana", isMember: true }
        const version = { status: "Current", decidedBy: person, decidedAtUtc: "2026-12-27T12:00:00Z", isDirect: false, isSelfApproved: true } as QualityDocumentVersion
        expect(decisionNote(version)).toContain("Aprobó: Ana")
        expect(decisionNote(version)).toContain("la misma persona")
        expect(decisionNote({ ...version, isDirect: true })).toContain("sin aprobación")
        expect(decisionNote({ ...version, decidedBy: null })).toBeNull()
    })

    it("no guarda una regla sin explicar", () => {
        const rule: QualityVersionRule = { levels: 1, newNeedsApproval: true, qualityReviewsFirst: false, changes: [{ kind: "Major", meaning: " ", needsApproval: true }] }
        expect(ruleProblem(rule)).toContain("Cambio mayor")
        expect(ruleProblem({ ...rule, changes: [{ ...rule.changes[0]!, meaning: "Cambia el fondo" }] })).toBeNull()
        expect([1, 2, 3].map(versionExample)).toEqual(["4", "4.5", "4.5.0"])
    })
})
