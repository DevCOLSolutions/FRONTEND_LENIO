import { describe, expect, it } from "vitest"
import type { QualityProcess } from "@/types/quality"
import type { QualityProfileItem } from "@/types/quality-profile"
import { documentOrigin, emptyLine, linesFrom, linesToSave, moveLine, processesBelow } from "./quality-profile"

const item = (data: Partial<QualityProfileItem>): QualityProfileItem => ({ text: "Informe", process: null, party: null, externalDocument: null, isFromOther: false, ...data })
const process = (publicId: string, parentPublicId: string | null, kind: QualityProcess["kind"]) => ({ publicId, parentPublicId, kind, name: publicId }) as QualityProcess
const place = (publicId: string, isMain: boolean) => ({ publicId, name: publicId, code: null, isMain })

describe("ficha del proceso", () => {
    it("edita solo lo propio y guarda sin líneas en blanco", () => {
        const lines = linesFrom([item({ isFromOther: true }), item({ party: "Familias" }), item({ process: { publicId: "p", name: "P", isRetired: false } })])
        expect(linesToSave([...lines, emptyLine("n")])).toEqual([
            { text: "Informe", processId: null, party: "Familias", externalDocumentId: null },
            { text: "Informe", processId: "p", party: null, externalDocumentId: null },
        ])
    })

    it("al pasar a escribirlo a mano suelta el proceso, y un requisito puede ser solo un documento", () => {
        const [line] = linesFrom([item({ process: { publicId: "p", name: "P", isRetired: false } })])
        expect(linesToSave([{ ...line!, other: true, party: " " }])[0]).toMatchObject({ processId: null, party: null })
        expect(linesToSave([{ ...emptyLine("n"), externalDocumentId: "d" }])).toHaveLength(1)
    })

    it("mueve una línea sin salirse de la lista", () => {
        const lines = [emptyLine("a"), emptyLine("b")]
        expect(moveLine(lines, 1, -1).map((l) => l.id)).toEqual(["b", "a"])
        expect(moveLine(lines, 1, 1)).toBe(lines)
    })

    it("dice de dónde viene cada documento", () => {
        const all = [process("misional", null, "Group"), process("academica", "misional", "Process"), process("evaluacion", "academica", "Subprocess")]
        const below = processesBelow(all, "misional")
        expect([...below.keys()]).toEqual(["academica", "evaluacion"])
        expect(documentOrigin([place("academica", true)], "academica", new Map())).toBeNull()
        expect(documentOrigin([place("evaluacion", true)], "misional", below)).toBe("Subproceso: evaluacion")
        expect(documentOrigin([place("otro", true), place("academica", false)], "academica", new Map())).toBe("Relacionado, es de otro")
        expect(documentOrigin([place("otro", true), place("evaluacion", false)], "misional", below)).toBe("Relacionado con evaluacion, es de otro")
    })
})
