import { describe, expect, it } from "vitest"
import { classScopeOfPath, entryMessages, loaderAreaForPath, messagesForArea, pickEntryOpening, type LoaderArea } from "./loader-messages"

const AREAS: LoaderArea[] = ["general", "classes", "classBoard", "students", "attendance", "evaluations", "planning", "homeworks", "announcements", "classSettings", "agenda", "academic", "lab", "repository", "teams", "inbox", "ai", "workspaceSettings"]

describe("entryMessages", () => {
    it("son 20 frases y la última es el cierre", () => {
        const messages = entryMessages()
        expect(messages).toHaveLength(20)
        expect(messages.at(-1)?.text).toMatch(/^Ya casi/)
    })

    it("la primera es la apertura elegida y no se cambia nada más", () => {
        const messages = entryMessages("Ya voy. Estoy abriendo tu espacio…")
        expect(messages[0]?.text).toBe("Ya voy. Estoy abriendo tu espacio…")
        expect(messages[1]?.text).toBe("Estoy abriendo tus clases…")
    })

    it("sin apertura usa la primera del catálogo", () => {
        expect(entryMessages()[0]?.text).toBe("Estoy preparando tu espacio de trabajo…")
    })

    it("ninguna frase de la entrada usa el nombre", () => {
        expect(entryMessages().some((m) => /Hola|\{nombre\}/.test(m.text))).toBe(false)
    })

    it("cada frase dura un tiempo distinto", () => {
        const durations = entryMessages().map((m) => m.ms)
        expect(durations.every((ms) => ms > 0)).toBe(true)
        expect(new Set(durations).size).toBe(durations.length)
    })
})

describe("pickEntryOpening", () => {
    const samples = Array.from({ length: 20 }, (_, i) => i / 20)

    it("solo ofrece saludos del momento del día o de cualquier hora", () => {
        const morning = new Set(samples.map((random) => pickEntryOpening({ hour: 9, random })))
        expect([...morning].some((t) => t.startsWith("Buenas noches") || t.startsWith("Buenas tardes"))).toBe(false)
        const night = new Set(samples.map((random) => pickEntryOpening({ hour: 22, random })))
        expect([...night].some((t) => t.startsWith("Buenos días") || t.startsWith("Buenas tardes") || t.startsWith("Empezamos"))).toBe(false)
    })

    it("nunca repite la apertura anterior", () => {
        for (const hour of [9, 15, 22]) {
            for (const random of samples) {
                const first = pickEntryOpening({ hour, random })
                expect(pickEntryOpening({ hour, previous: first, random })).not.toBe(first)
            }
        }
    })

    it("no usa el nombre en ninguna apertura", () => {
        for (const hour of [9, 15, 22]) for (const random of samples) expect(pickEntryOpening({ hour, random })).not.toMatch(/Hola|\{nombre\}/)
    })

    it("con distintos números sale más de una apertura", () => {
        expect(new Set(samples.map((random) => pickEntryOpening({ hour: 15, random }))).size).toBeGreaterThan(1)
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
        ["/w/abc/classes/xyz", "classBoard"],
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

describe("classScopeOfPath", () => {
    it("devuelve la clase para sus pestañas y su página", () => {
        expect(classScopeOfPath("/w/abc/classes/xyz")).toBe("/w/abc/classes/xyz")
        expect(classScopeOfPath("/w/abc/classes/xyz/evaluations")).toBe("/w/abc/classes/xyz")
    })

    it("no es de una clase si es otra sección o la lista de clases", () => {
        expect(classScopeOfPath("/w/abc/classes")).toBeNull()
        expect(classScopeOfPath("/w/abc/agenda")).toBeNull()
        expect(classScopeOfPath("/auth")).toBeNull()
    })

    it("dos clases distintas no comparten alcance", () => {
        expect(classScopeOfPath("/w/abc/classes/xyz/students")).not.toBe(classScopeOfPath("/w/abc/classes/otra/students"))
    })
})
