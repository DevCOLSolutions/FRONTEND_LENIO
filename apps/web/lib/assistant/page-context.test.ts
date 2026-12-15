import { describe, expect, it } from "vitest"
import { resolveAssistantContext } from "./page-context"

describe("contexto del agente", () => {
    it("dice en qué clase está y con qué curso", () => {
        const ctx = resolveAssistantContext("/w/abc/classes/xyz", { className: "Ciencias Naturales", classGrade: "6°" })
        expect(ctx.message).toBe("Estás en tu clase Ciencias Naturales de 6°.")
    })

    it("nombra la sección de la clase", () => {
        const ctx = resolveAssistantContext("/w/abc/classes/xyz/homeworks", { className: "Matemáticas" })
        expect(ctx.message).toBe("Estás viendo las tareas de tu clase Matemáticas.")
    })

    it("reconoce la agenda y Lenio Lab", () => {
        expect(resolveAssistantContext("/w/abc/calendar").message).toBe("Estás en tu agenda.")
        const lab = resolveAssistantContext("/w/abc/lab")
        expect(lab.message).toBe("Estás en Lenio Lab.")
    })

    it("nombra el documento abierto", () => {
        expect(resolveAssistantContext("/w/abc/lab/doc1", { documentName: "Plan semanal" }).message).toBe("Estás en el documento “Plan semanal”.")
    })

    it("tiene un mensaje para pantallas desconocidas", () => {
        expect(resolveAssistantContext("/w/abc/otra").message).toBe("Estás en tu espacio de Lenio.")
    })
})
