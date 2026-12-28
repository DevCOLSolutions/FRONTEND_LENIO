import { describe, expect, it } from "vitest"
import type { QualityProcess } from "@/types/quality"
import { placeName, processFilterOptions, readSearch, withReturn, writeSearch } from "./quality-search"

const none = { text: "", processId: null, type: null, status: null }
const read = (query: string) => readSearch(new URLSearchParams(query))
const process = (publicId: string, parentPublicId: string | null, kind: QualityProcess["kind"]) =>
    ({ publicId, parentPublicId, kind, name: publicId, code: null, sortOrder: 0 }) as QualityProcess

describe("buscador de Quality", () => {
    it("la dirección guarda la búsqueda y conserva el proceso elegido", () => {
        const query = writeSearch(new URLSearchParams("process=p1&tab=documents"), { ...none, text: " guía ", status: "Current" })
        expect(new URLSearchParams(query).get("process")).toBe("p1")
        expect(read(query)).toEqual({ ...none, text: "guía", status: "Current" })
        expect(writeSearch(new URLSearchParams(query), null)).toBe("process=p1&tab=documents")
    })

    it("sigue abierta sin texto ni filtros, y cerrada si nadie buscó", () => {
        expect(read(writeSearch(new URLSearchParams(), none))).toEqual(none)
        expect(read("process=p1")).toBeNull()
    })

    it("ignora filtros que no existen", () => {
        expect(read("type=toString&status=Otro")).toEqual(none)
    })

    it("se puede filtrar por un macroproceso completo, aunque esté vacío", () => {
        const options = processFilterOptions([process("misional", null, "Group"), process("academica", "misional", "Process"), process("apoyo", null, "Group")])
        expect(options.map((g) => g.options.map((o) => o.publicId))).toEqual([["apoyo"], ["misional", "academica"]])
    })

    it("dice dónde está y cómo volver", () => {
        const place = (name: string, isMain: boolean) => ({ publicId: name, name, code: null, isMain })
        expect(placeName([place("Uno", false), place("Dos", true)])).toBe("Dos")
        expect(placeName([place("Uno", false)])).toBe("Uno")
        expect(placeName([])).toBeNull()
        expect(new URL(withReturn("/d", "q=a&in=b"), "http://x").searchParams.get("from")).toBe("q=a&in=b")
    })
})
