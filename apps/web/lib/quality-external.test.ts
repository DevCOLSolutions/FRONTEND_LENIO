import { describe, expect, it } from "vitest"
import type { QualityExternalEdition } from "@/types/quality-external"
import { editionDecision, externalStatuses, inOneYear, normalizeUrl } from "./quality-external"

const current = { editionId: "e", reference: "1290 de 2009", issuedOn: null, officialUrl: null, hasFile: false, adoptedAtUtc: "2026-01-01T00:00:00Z" }

describe("documentos externos", () => {
    it("dice en qué van", () => {
        const labels = (data: Partial<Parameters<typeof externalStatuses>[0]>) =>
            externalStatuses({ current: null, pendingStatus: null, isRetired: false, nextReviewOn: null, ...data }).map((s) => s.label)
        expect(labels({ pendingStatus: "InReview" })).toEqual(["Por adoptar"])
        expect(labels({ current, pendingStatus: "Returned" })).toEqual(["Vigente", "Devuelta"])
        expect(labels({ current, nextReviewOn: "2020-01-01" })).toEqual(["Vigente", "Toca revisarlo"])
        expect(labels({ pendingStatus: "InReview", nextReviewOn: "2020-01-01" })).toEqual(["Por adoptar"])
        expect(labels({ current, isRetired: true })).toEqual(["Retirado"])
    })

    it("cuenta quién decidió y con qué soporte", () => {
        const edition = {
            status: "Current", decidedBy: { userId: "d", name: "Diego", isMember: true }, decidedAtUtc: "2026-05-10T12:00:00Z",
            approvalNote: "Acta 3", returnReason: null, isSelfApproved: false,
        } as QualityExternalEdition
        expect(editionDecision(edition)).toMatch(/^Adoptó: Diego · .* · Acta 3$/)
        expect(editionDecision({ ...edition, status: "Returned", returnReason: "Es la de 2031" })).toMatch(/^Devolvió: Diego · .* · Es la de 2031$/)
        expect(editionDecision({ ...edition, decidedBy: null })).toBeNull()
    })

    it("completa el enlace y sugiere revisar en un año", () => {
        expect(normalizeUrl(" www.mineducacion.gov.co ")).toBe("https://www.mineducacion.gov.co")
        expect(normalizeUrl("http://example.com")).toBe("http://example.com")
        expect(normalizeUrl("")).toBe("")
        expect(inOneYear(new Date(2026, 11, 27))).toBe("2027-12-27")
    })
})
