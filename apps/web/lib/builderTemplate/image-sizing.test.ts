import { describe, expect, it } from "vitest"
import { imageSizeInGrid } from "./image-sizing"

// Hoja carta con márgenes de 20 mm: 176 mm útiles, o sea 14,67 mm por columna.
const USABLE = 176

describe("imageSizeInGrid", () => {
    it("una imagen pequeña ocupa solo las columnas que necesita", () => {
        // 200 × 120 px = 52,9 × 31,8 mm → 4 columnas (58,7 mm) y 7 filas de 5 mm
        expect(imageSizeInGrid({ width: 200, height: 120 }, USABLE)).toEqual({ colSpan: 4, rowSpan: 7 })
    })

    it("una imagen más ancha que la hoja ocupa todo el ancho y baja su alto en proporción", () => {
        // 1600 × 800 px: se reduce a 176 mm de ancho → 88 mm de alto → 18 filas
        expect(imageSizeInGrid({ width: 1600, height: 800 }, USABLE)).toEqual({ colSpan: 12, rowSpan: 18 })
    })

    it("nunca devuelve menos de una columna ni una fila", () => {
        expect(imageSizeInGrid({ width: 1, height: 1 }, USABLE)).toEqual({ colSpan: 1, rowSpan: 1 })
    })

    it("sin dimensiones conocidas no decide nada", () => {
        expect(imageSizeInGrid({ width: 0, height: 0 }, USABLE)).toBeNull()
        expect(imageSizeInGrid({ width: 100, height: 100 }, 0)).toBeNull()
    })
})
