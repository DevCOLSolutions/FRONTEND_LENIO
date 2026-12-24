import { describe, expect, it } from "vitest"
import { levelTops, levelsInOrder, passingFrom } from "./scale-levels"

describe("rangos calculados de la escala", () => {
    it("cada nivel llega un paso antes del siguiente", () => {
        expect(levelTops([1, 3, 4], 5, 1)).toEqual([2.9, 3.9, 5])
        expect(levelTops([0, 60, 80], 100, 0)).toEqual([59, 79, 100])
        expect(levelTops([1, 3], 5, 2)).toEqual([2.99, 5])
    })
    it("la aprobatoria es donde empieza el primer nivel que aprueba", () => {
        expect(passingFrom([1, 3, 4], [false, true, true])).toBe(3)
        expect(passingFrom([1, 3], [false, false])).toBeUndefined()
    })
    it("detecta niveles cruzados o fuera de la escala", () => {
        expect(levelsInOrder([1, 3, 4], 5)).toBe(true)
        expect(levelsInOrder([1, 4, 4], 5)).toBe(false)
        expect(levelsInOrder([1, 6], 5)).toBe(false)
        expect(levelsInOrder([1, NaN], 5)).toBe(false)
    })
})
