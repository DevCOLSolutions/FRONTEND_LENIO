import { describe, expect, it } from "vitest"
import type { Clase } from "@/types/classes"
import { transferDestinations } from "./transfer-destinations"

const clase = (id: string, grado: string, extra: Partial<Clase> = {}) => ({ id, nanoId: id, grado, area: "Ciencias", año: 2026, estado: "activa", ...extra }) as Clase

describe("transferDestinations", () => {
    const origin = clase("a", "Sexto")

    it("solo ofrece clases activas del mismo grado, asignatura y año", () => {
        const list = [origin, clase("b", "sexto"), clase("c", "Séptimo"), clase("f", "Sexto", { area: "Matemáticas" }), clase("d", "Sexto", { año: 2025 }), clase("e", "Sexto", { estado: "archivada" as Clase["estado"] })]
        expect(transferDestinations(list, "a").map((c) => c.id)).toEqual(["b"])
    })
    it("no ofrece nada si no se sabe el grado de origen", () => {
        expect(transferDestinations([clase("a", ""), clase("b", "")], "a")).toEqual([])
    })
})
