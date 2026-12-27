import { describe, expect, it } from "vitest"
import type { QualityDocument, QualityProcess } from "@/types/quality"
import { accessNote, documentStatuses, initialPlacement, processOptions, toRepoNode } from "./quality-documents"

const process = (publicId: string, parentPublicId: string | null, kind: QualityProcess["kind"], name: string): QualityProcess => ({
    publicId, parentPublicId, kind, name, code: null, objective: null, responsible: null, yearGrouping: null,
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

    it("abre un documento de Lenio Lab como tal", () => {
        const document: QualityDocument = {
            nodeId: "n1", name: "Guía", type: "Document", mimeType: null, fileExtension: null, sizeInBytes: 0,
            documentTemplateId: "t1", modifiedAtUtc: "2026-12-27T00:00:00Z", isVisibleToMembers: true, processes: [],
            code: null, currentVersion: "1.0", currentSinceUtc: null, pendingStatus: null, isRetired: false, startVersion: null,
        }
        expect(toRepoNode(document)).toMatchObject({ id: "n1", documentTemplateId: "t1", origin: "lenio" })
        expect(toRepoNode({ ...document, type: "File", documentTemplateId: null })).toMatchObject({ origin: "upload" })
    })
})
