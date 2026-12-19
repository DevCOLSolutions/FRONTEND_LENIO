import { describe, expect, it } from "vitest"
import { trashItemLabel, countByKind, daysLeftLabel, filterTrash, isPurgeSoon, purgeWarning, restoreNote } from "./trash"
import type { TrashItem } from "@/types/trash"

const item = (kind: TrashItem["kind"], id: string = kind): TrashItem => ({ kind, id, name: id, context: "", deletedAtUtc: null, purgeScheduledAtUtc: null, daysRemaining: 10, deletedBy: null })

describe("daysLeftLabel", () => {
    it.each([
        [0, "Se borra hoy"],
        [-1, "Se borra hoy"],
        [1, "Queda 1 día"],
        [12, "Quedan 12 días"],
    ])("%i → %s", (days, label) => expect(daysLeftLabel(days)).toBe(label))
})

describe("isPurgeSoon", () => {
    it("destaca cuando quedan pocos días", () => {
        expect(isPurgeSoon(3)).toBe(true)
        expect(isPurgeSoon(4)).toBe(false)
    })
})

describe("countByKind y filterTrash", () => {
    const items = [item("class", "a"), item("class", "b"), item("academicYear")]
    it("cuenta por tipo", () => expect(countByKind(items)).toEqual({ academicYear: 1, class: 2, classAssignment: 0, repositoryNode: 0 }))
    it("filtra por tipo y 'all' deja todo", () => {
        expect(filterTrash(items, "class")).toHaveLength(2)
        expect(filterTrash(items, "all")).toHaveLength(3)
    })
})

describe("trashItemLabel", () => {
    it("una carpeta se llama Carpeta y un archivo, Archivo", () => {
        expect(trashItemLabel({ kind: "repositoryNode", name: "Planeaciones", nodeType: "Folder" })).toBe("Carpeta")
        expect(trashItemLabel({ kind: "repositoryNode", name: "Planeaciones" })).toBe("Carpeta")
        expect(trashItemLabel({ kind: "repositoryNode", name: "guia.pdf", nodeType: "File" })).toBe("Archivo")
        expect(trashItemLabel({ kind: "class", name: "Historia" })).toBe("Clase")
    })
})

describe("textos", () => {
    it("solo años y clases explican cómo vuelven", () => {
        expect(restoreNote("academicYear")).toContain("planeación")
        expect(restoreNote("class")).toContain("archivada")
        expect(restoreNote("classAssignment")).toBeUndefined()
    })
    it("cada tipo advierte qué se pierde", () => {
        for (const kind of ["academicYear", "class", "classAssignment", "repositoryNode"] as const) expect(purgeWarning(kind).length).toBeGreaterThan(10)
    })
})
