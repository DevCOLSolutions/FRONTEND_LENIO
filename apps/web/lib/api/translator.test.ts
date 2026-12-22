import { describe, expect, it } from "vitest"
import { getApiErrorMessage } from "./translator"
import { ApiError } from "./errors"

const apiError = (detail: string, code?: string) => new ApiError({ message: detail, status: 409, statusText: "Conflict", data: { detail }, url: "/x", code })

describe("getApiErrorMessage", () => {
    it("traduce por el código del servidor", () => {
        expect(getApiErrorMessage(apiError("The academic period is already closed and consolidated.", "ClassAcademicPeriod.AlreadyClosed"))).toBe("Ese periodo ya está cerrado.")
    })

    it("nunca muestra un mensaje en inglés", () => {
        expect(getApiErrorMessage(apiError("The grade tree could not be saved for this class."), "Intenta de nuevo.")).toBe("Intenta de nuevo.")
        expect(getApiErrorMessage(new Error("Failed to load"), "Intenta de nuevo.")).not.toMatch(/Failed/)
    })

    it("respeta los mensajes en español del servidor", () => {
        expect(getApiErrorMessage(apiError("No tienes permiso para esta acción."))).toBe("No tienes permiso para esta acción.")
    })
})
