import { describe, expect, it } from "vitest"
import type { QualityDocument, QualityProcess } from "@/types/quality"
import { initialPlacement, processOptions, toRepoNode } from "./quality-documents"

const process = (publicId: string, parentPublicId: string | null, kind: QualityProcess["kind"], name: string): QualityProcess => ({
    publicId, parentPublicId, kind, name, code: null, objective: null, responsible: null, yearGrouping: null,
    isVisibleToMembers: false, sortOrder: 0, isRetired: false,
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

    it("abre un documento de Lenio Lab como tal", () => {
        const document: QualityDocument = {
            nodeId: "n1", name: "Guía", type: "Document", mimeType: null, fileExtension: null, sizeInBytes: 0,
            documentTemplateId: "t1", modifiedAtUtc: "2026-12-27T00:00:00Z", isVisibleToMembers: true, processes: [],
        }
        expect(toRepoNode(document)).toMatchObject({ id: "n1", documentTemplateId: "t1", origin: "lenio" })
        expect(toRepoNode({ ...document, type: "File", documentTemplateId: null })).toMatchObject({ origin: "upload" })
    })
})
