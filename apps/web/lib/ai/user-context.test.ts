import { describe, expect, it } from "vitest"
import { countWords, totalWords } from "./user-context"

describe("countWords", () => {
  it("cuenta palabras separadas por espacios y saltos de línea", () => {
    expect(countWords("Respuestas breves\ny con listas")).toBe(5)
  })
  it("un texto vacío o con solo espacios tiene cero palabras", () => {
    expect(countWords("")).toBe(0)
    expect(countWords("   \n ")).toBe(0)
  })
})

describe("totalWords", () => {
  it("suma las palabras de los cuatro campos", () => {
    expect(totalWords({ responseStyle: "uno dos", practice: "tres", pedagogicalPreferences: "", fixedInstructions: "cuatro cinco seis" })).toBe(6)
  })
})
