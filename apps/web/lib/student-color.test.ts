import { describe, expect, it } from "vitest"
import { studentColor } from "./student-color"

describe("studentColor", () => {
    it("es siempre el mismo para la misma persona, sin importar mayúsculas", () => {
        expect(studentColor("Ana", "Ruiz")).toEqual(studentColor("ANA", "RUIZ"))
    })
    it("reparte varios colores entre personas distintas", () => {
        const names = ["Ana", "Juan", "Laura", "Pedro", "Sofía", "Mateo", "Valentina", "Samuel", "Isabella", "Tomás"]
        expect(new Set(names.map((n) => studentColor(n, "Pérez").backgroundColor)).size).toBeGreaterThan(4)
    })
})
