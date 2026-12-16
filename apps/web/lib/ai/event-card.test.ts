import { describe, expect, it } from "vitest"
import { eventBannerColor, formatEventDate, formatEventTime, formatEventWhen, parseLocal } from "./event-card"

describe("parseLocal", () => {
  it("separa fecha y hora sin zona horaria", () => {
    expect(parseLocal("2026-12-18T15:00")).toEqual({ day: 18, month: "dic", weekday: "vie", weekdayFull: "Viernes", monthFull: "diciembre", time: "3:00 p. m." })
  })
  it("acepta solo la fecha", () => {
    expect(parseLocal("2026-12-18")?.time).toBeNull()
  })
  it("devuelve null si no es una fecha", () => {
    expect(parseLocal("mañana")).toBeNull()
  })
})

describe("formatEventWhen", () => {
  it("un evento del mismo día muestra el rango de horas", () => {
    expect(formatEventWhen("2026-12-18T15:00", "2026-12-18T16:30", false)).toBe("vie 18 dic · 3:00 p. m. – 4:30 p. m.")
  })
  it("todo el día", () => {
    expect(formatEventWhen("2026-12-18", undefined, true)).toBe("vie 18 dic · Todo el día")
  })
  it("las 12 de la noche y del mediodía", () => {
    expect(parseLocal("2026-12-18T00:05")?.time).toBe("12:05 a. m.")
    expect(parseLocal("2026-12-18T12:00")?.time).toBe("12:00 p. m.")
  })
})

describe("formatEventDate y formatEventTime", () => {
  it("fecha con el día completo en mayúscula inicial", () => {
    expect(formatEventDate("2026-12-18T15:00")).toBe("Viernes 18 de diciembre")
  })
  it("hora en su propia línea", () => {
    expect(formatEventTime("2026-12-18T15:00", "2026-12-18T16:00", false)).toBe("3:00 p. m. – 4:00 p. m.")
    expect(formatEventTime("2026-12-18", undefined, true)).toBe("Todo el día")
  })
  it("si termina otro día, lo dice", () => {
    expect(formatEventTime("2026-12-18T15:00", "2026-12-19T09:00", false)).toBe("3:00 p. m. – Sábado 19 de diciembre, 9:00 a. m.")
  })
})

describe("eventBannerColor", () => {
  it("usa un color de la paleta y uno por defecto para tipos desconocidos", () => {
    expect(eventBannerColor("Exam").hex).toMatch(/^#/)
    expect(eventBannerColor("Otro")).toEqual(eventBannerColor("General"))
  })
})
