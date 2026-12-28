import { describe, expect, it } from "vitest"
import type { QualityDocument, QualityProcess } from "@/types/quality"
import { accessNote, documentStatuses, initialPlacement, processOptions, reviewState, toRepoNode, waitingFor } from "./quality-documents"

const process = (publicId: string, parentPublicId: string | null, kind: QualityProcess["kind"], name: string): QualityProcess => ({
    publicId, parentPublicId, kind, name, code: null, objective: null, scope: null, responsible: null, approver: null, yearGrouping: null,
    sortOrder: 0, isRetired: false,
})
const placed = (publicId: string, isMain: boolean) => ({ publicId, name: publicId.toUpperCase(), code: null, isMain })

describe("documentos de Quality", () => {
    it("ofrece procesos y subprocesos, nunca grupos, y conserva los retirados que ya tenía", () => {
        const processes = [process("g", null, "Group", "Misionales"), process("p", "g", "Process", "Académica"), process("s", "p", "Subprocess", "Planeación"), process("v", null, "Group", "Vacío")]
        expect(processOptions(processes, [placed("p", true), placed("x", false)])).toEqual([
            { label: "Misionales", options: [{ publicId: "p", label: "Académica" }, { publicId: "s", label: "Académica / Planeación" }] },
            { label: "Retirados", options: [{ publicId: "x", label: "X" }] },
        ])
    })

    it("no cambia el proceso principal de un archivo que ya estaba en Quality", () => {
        expect(initialPlacement([], "p")).toEqual({ main: "p", related: [] })
        expect(initialPlacement([placed("a", true)], "p")).toEqual({ main: "a", related: ["p"] })
        expect(initialPlacement([placed("a", true), placed("p", false)], "p")).toEqual({ main: "a", related: ["p"] })
        expect(initialPlacement([])).toEqual({ main: "", related: [] })
    })

    it("dice en qué va cada documento y quién lo ve", () => {
        const labels = (data: Partial<QualityDocument>) =>
            documentStatuses({ currentVersion: null, pendingStatus: null, isRetired: false, ...data }).map((s) => s.label)
        expect(labels({})).toEqual(["Borrador"])
        expect(labels({ pendingStatus: "InReview" })).toEqual(["En revisión"])
        expect(labels({ currentVersion: "2.1.0", pendingStatus: "Returned" })).toEqual(["Versión 2.1.0 vigente", "Devuelta"])
        expect(labels({ currentVersion: "2.1.0", isRetired: true })).toEqual(["Retirado"])
        expect(accessNote({ currentVersion: null, isVisibleToMembers: true, isRetired: false })).toBe("Lo verán todos cuando esté vigente")
        expect(accessNote({ currentVersion: "1.0", isVisibleToMembers: true, isRetired: false })).toBeNull()
    })

    it("avisa desde 30 días antes de la revisión y sigue avisando si se pasó", () => {
        const now = new Date(2026, 11, 27, 22)
        expect(reviewState(null, now)).toBeNull()
        expect(reviewState("2027-01-27", now)).toBeNull()
        expect(reviewState("2027-01-26", now)).toBe("soon")
        expect(reviewState("2026-12-28", now)).toBe("soon")
        expect(reviewState("2026-12-27", now)).toBe("due")
        const overdue = { currentVersion: "1.0", pendingStatus: null, isRetired: false, nextReviewOn: "2020-01-01" }
        expect(documentStatuses(overdue).map((s) => s.label)).toEqual(["Versión 1.0 vigente", "Toca revisarlo"])
        expect(documentStatuses({ ...overdue, isRetired: true }).map((s) => s.label)).toEqual(["Retirado"])
    })

    it("dice a quién se espera cuando una versión está en revisión", () => {
        const approver = { userId: "u1", name: "Ana", isMember: true }
        const version = { awaitsQualityReview: false }
        expect(waitingFor({ version, approver, isMine: false })).toBe("Falta que se apruebe: la aprueba Ana.")
        expect(waitingFor({ version, approver: null, isMine: true })).toBe("Pediste esta aprobación, así que la da otra persona.")
        expect(waitingFor({ version: { awaitsQualityReview: true }, approver, isMine: false })).toContain("Primero la revisa quien administra la calidad")
    })

    it("abre un documento de Lenio Lab como tal", () => {
        const document: QualityDocument = {
            nodeId: "n1", name: "Guía", type: "Document", mimeType: null, fileExtension: null, sizeInBytes: 0,
            documentTemplateId: "t1", modifiedAtUtc: "2026-12-27T00:00:00Z", isVisibleToMembers: true, processes: [],
            code: null, currentVersion: "1.0", currentSinceUtc: null, pendingStatus: null, isRetired: false, startVersion: null,
            responsible: null, responsibleIsFromProcess: false, nextReviewOn: null, takesPart: true,
        }
        expect(toRepoNode(document)).toMatchObject({ id: "n1", documentTemplateId: "t1", origin: "lenio" })
        expect(toRepoNode({ ...document, type: "File", documentTemplateId: null })).toMatchObject({ origin: "upload" })
    })
})
