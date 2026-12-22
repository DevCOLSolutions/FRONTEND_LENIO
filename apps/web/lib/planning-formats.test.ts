import { describe, expect, it } from "vitest"
import { planningFormats } from "./planning-formats"

const doc = (id: string, extra: object = {}) => ({ id, tipo: "formato", archivado: false, modificadoEn: "2026-01-01", ...extra })

describe("planningFormats", () => {
    it("incluye los borradores y deja fuera archivados y otros tipos", () => {
        const result = planningFormats([
            doc("publicado", { tienePublicada: true }),
            doc("borrador", { tienePublicada: false, modificadoEn: "2026-02-01" }),
            doc("archivado", { archivado: true }),
            doc("taller", { tipo: "taller" }),
        ] as never)
        expect(result.map((d) => d.id)).toEqual(["borrador", "publicado"])
    })
})
