import { describe, expect, it } from "vitest"
import type { RepoNode } from "@/types/RepoNode"
import { filterAndSortNodes } from "./filter-nodes"

const node = (over: Partial<RepoNode>): RepoNode =>
    ({ id: over.name, name: "x", type: "document", modifiedAt: "2026-01-01", size: 0, ...over }) as RepoNode

const nodes = [
    node({ name: "Zeta", type: "document", size: 10, modifiedAt: "2026-01-02" }),
    node({ name: "Ángel", type: "document", size: 50, modifiedAt: "2026-01-03" }),
    node({ name: "Carpeta", type: "folder" }),
]
const base = { search: "", typeFilter: "all" as const, sortBy: "name-asc" as const }

describe("filterAndSortNodes", () => {
    it("pone las carpetas primero y ordena por nombre", () => {
        expect(filterAndSortNodes(nodes, base).map((n) => n.name)).toEqual(["Carpeta", "Ángel", "Zeta"])
    })

    it("busca sin importar tildes ni mayúsculas", () => {
        expect(filterAndSortNodes(nodes, { ...base, search: "angel" }).map((n) => n.name)).toEqual(["Ángel"])
    })

    it("filtra por tipo", () => {
        expect(filterAndSortNodes(nodes, { ...base, typeFilter: "folder" }).map((n) => n.name)).toEqual(["Carpeta"])
    })

    it("ordena por tamaño y por fecha, de mayor a menor", () => {
        expect(filterAndSortNodes(nodes, { ...base, sortBy: "size" }).map((n) => n.name)).toEqual(["Carpeta", "Ángel", "Zeta"])
        expect(filterAndSortNodes(nodes, { ...base, sortBy: "date" }).map((n) => n.name)[1]).toBe("Ángel")
    })
})
