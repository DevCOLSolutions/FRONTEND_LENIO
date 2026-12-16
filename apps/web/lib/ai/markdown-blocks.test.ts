import { describe, expect, it } from "vitest"
import { splitMarkdownBlocks } from "./markdown-blocks"

describe("splitMarkdownBlocks", () => {
  it("separa por líneas en blanco", () => {
    expect(splitMarkdownBlocks("Hola\n\n- a\n- b\n\nAdiós")).toEqual(["Hola", "- a\n- b", "Adiós"])
  })
  it("no parte los bloques de código aunque tengan líneas en blanco", () => {
    expect(splitMarkdownBlocks("Código:\n\n```js\nuno\n\ndos\n```\n\nFin")).toEqual(["Código:", "```js\nuno\n\ndos\n```", "Fin"])
  })
  it("ignora líneas en blanco al inicio, al final y repetidas", () => {
    expect(splitMarkdownBlocks("\n\nA\n\n\n\nB\n\n")).toEqual(["A", "B"])
  })
  it("un texto vacío no tiene bloques", () => {
    expect(splitMarkdownBlocks("")).toEqual([])
  })
  it("mientras llega el texto solo cambia el último bloque", () => {
    const before = splitMarkdownBlocks("Uno\n\nDos par")
    const after = splitMarkdownBlocks("Uno\n\nDos parcial")
    expect(after[0]).toBe(before[0])
    expect(after[1]).not.toBe(before[1])
  })
})
