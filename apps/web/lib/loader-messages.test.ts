import { describe, expect, it } from "vitest"
import { entryMessages, loaderAreaForPath, messagesForArea, type LoaderArea } from "./loader-messages"

const AREAS: LoaderArea[] = ["general", "classes", "students", "attendance", "evaluations", "planning", "homeworks", "announcements", "classSettings", "agenda", "academic", "lab", "repository", "teams", "inbox", "ai", "workspaceSettings"]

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

describe("messagesForArea", () => {
    it.each(AREAS)("el área %s tiene al menos una frase", (area) => {
        expect(messagesForArea(area).length).toBeGreaterThan(0)
    })

    it("cada área muestra solo sus frases", () => {
        expect(messagesForArea("repository").map((m) => m.text)).toEqual(["Estoy cargando tu repositorio de archivos…"])
        expect(messagesForArea("lab")).toHaveLength(2)
        expect(messagesForArea("attendance")[0]?.text).toBe("Estoy repasando la lista de asistencia de tu clase…")
    })

    it("las frases de ninguna área llevan saludo con nombre", () => {
        for (const area of AREAS) expect(messagesForArea(area).some((m) => m.text.startsWith("Hola"))).toBe(false)
    })
})

describe("loaderAreaForPath", () => {
    it.each([
        ["/w/abc/classes", "classes"],
        ["/w/abc/classes/xyz", "classes"],
        ["/w/abc/classes/xyz/evaluations", "evaluations"],
        ["/w/abc/classes/xyz/settings", "classSettings"],
        ["/w/abc/classes/xyz/anuncios", "announcements"],
        ["/w/abc/agenda", "agenda"],
        ["/w/abc/academic/academic-years", "academic"],
        ["/w/abc/lab", "lab"],
        ["/w/abc/repository", "repository"],
        ["/w/abc/settings", "workspaceSettings"],
        ["/w/abc/inbox", "inbox"],
        ["/w/abc", "general"],
        ["/auth", "general"],
    ])("%s → %s", (path, area) => {
        expect(loaderAreaForPath(path)).toBe(area)
    })
})
