import { describe, expect, it } from "vitest"
import { entryMessages } from "./workspace-entry-messages"

describe("entryMessages", () => {
    it("son 20 frases y la última es el cierre", () => {
        const messages = entryMessages("Andrés")
        expect(messages).toHaveLength(20)
        expect(messages.at(-1)?.text).toMatch(/^Ya casi/)
    })

    it("la primera saluda por el nombre y las demás no", () => {
        const messages = entryMessages("Andrés")
        expect(messages[0]?.text).toBe("Hola, Andrés. Estoy preparando tu espacio de trabajo…")
        expect(messages.slice(1).some((m) => m.text.includes("Andrés"))).toBe(false)
    })

    it("sin nombre, la primera va sin saludo", () => {
        expect(entryMessages()[0]?.text).toBe("Estoy preparando tu espacio de trabajo…")
        expect(entryMessages("  ")[0]?.text).toBe("Estoy preparando tu espacio de trabajo…")
    })

    it("cada frase dura un tiempo distinto", () => {
        const durations = entryMessages("Andrés").map((m) => m.ms)
        expect(durations.every((ms) => ms > 0)).toBe(true)
        expect(new Set(durations).size).toBe(durations.length)
    })
})
