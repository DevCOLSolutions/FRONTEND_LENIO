import { strFromU8, unzipSync } from "fflate"
import { describe, expect, it } from "vitest"
import { createXlsx } from "./xlsx-writer"

const sheetOf = (file: Uint8Array) => strFromU8(unzipSync(file)["xl/worksheets/sheet1.xml"]!)

describe("escribir un Excel", () => {
    it("guarda números como números y lo demás como texto", () => {
        const sheet = sheetOf(createXlsx("Estudiantes", [["#", "Nombre"], [1, "Ana & Luis <6A>"]], [5, 20]))
        expect(sheet).toContain("<c><v>1</v></c>")
        expect(sheet).toContain("Ana &amp; Luis &lt;6A&gt;")
        expect(sheet).toContain('<col min="2" max="2" width="20" customWidth="1"/>')
    })

    it("nunca escribe fórmulas ni caracteres que dañen el archivo", () => {
        const sheet = sheetOf(createXlsx("Hoja", [["=1+1", "a\u0000b"]], []))
        expect(sheet).not.toContain("<f>")
        expect(sheet).toContain("=1+1")
        expect(sheet).toContain(">ab<")
    })
})
