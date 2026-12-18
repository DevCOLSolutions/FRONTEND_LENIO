import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { clearPendingInvitation, getPendingInvitation, invitationPath, setPendingInvitation } from "./pending-invitation"

function fakeStorage() {
    const data = new Map<string, string>()
    return {
        getItem: (key: string) => data.get(key) ?? null,
        setItem: (key: string, value: string) => void data.set(key, value),
        removeItem: (key: string) => void data.delete(key),
    }
}

describe("invitación pendiente", () => {
    beforeEach(() => vi.stubGlobal("window", { sessionStorage: fakeStorage() }))
    afterEach(() => vi.unstubAllGlobals())

    it("guarda y recupera el token hasta que se limpia", () => {
        expect(getPendingInvitation()).toBeNull()
        setPendingInvitation("tok")
        expect(getPendingInvitation()).toBe("tok")
        clearPendingInvitation()
        expect(getPendingInvitation()).toBeNull()
    })

    it("no falla cuando el almacenamiento del navegador no está disponible", () => {
        vi.stubGlobal("window", {
            sessionStorage: {
                getItem: () => {
                    throw new Error("bloqueado")
                },
                setItem: () => {
                    throw new Error("bloqueado")
                },
                removeItem: () => {
                    throw new Error("bloqueado")
                },
            },
        })

        expect(getPendingInvitation()).toBeNull()
        expect(() => setPendingInvitation("tok")).not.toThrow()
        expect(() => clearPendingInvitation()).not.toThrow()
    })

    it("usa la misma ruta que el enlace del correo", () => {
        expect(invitationPath("abc")).toBe("/invitations/abc/accept")
    })
})
