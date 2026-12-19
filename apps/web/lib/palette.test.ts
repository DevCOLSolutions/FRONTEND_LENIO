import { describe, expect, it } from "vitest"
import { DEFAULT_WORKSPACE_PALETTE_ID, lenioPalette, resolveWorkspacePalette } from "./palette"

describe("resolveWorkspacePalette", () => {
    it("devuelve el color pedido cuando existe", () => {
        expect(resolveWorkspacePalette("navy").hex).toBe("#163A59")
    })

    it("usa Salvia cuando el espacio no tiene color o es el antiguo «default»", () => {
        const sage = lenioPalette.find((c) => c.id === DEFAULT_WORKSPACE_PALETTE_ID)
        expect(resolveWorkspacePalette(undefined)).toBe(sage)
        expect(resolveWorkspacePalette(null)).toBe(sage)
        expect(resolveWorkspacePalette("default")).toBe(sage)
        expect(resolveWorkspacePalette("no-existe")).toBe(sage)
    })

    it("el color por defecto es un verde de la paleta de Lenio", () => {
        expect(DEFAULT_WORKSPACE_PALETTE_ID).toBe("sage")
        expect(lenioPalette.some((c) => c.id === DEFAULT_WORKSPACE_PALETTE_ID)).toBe(true)
    })
})
