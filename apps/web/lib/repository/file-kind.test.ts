import { describe, expect, it } from "vitest"
import { fileKind, isLenioNode, lenioFileName } from "./file-kind"

const node = (over: Record<string, unknown>) => ({ type: "document" as const, name: "x", ...over })

describe("fileKind", () => {
    it("reconoce los archivos subidos por tipo MIME", () => {
        expect(fileKind(node({ mimeType: "application/pdf" }))).toBe("pdf")
        expect(fileKind(node({ mimeType: "image/png" }))).toBe("image")
        expect(fileKind(node({ mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }))).toBe("word")
        expect(fileKind(node({ mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" }))).toBe("excel")
        expect(fileKind(node({ mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation" }))).toBe("powerpoint")
    })

    it("si no hay MIME usa la extensión, del campo o del nombre", () => {
        expect(fileKind(node({ name: "Informe.DOCX" }))).toBe("word")
        expect(fileKind(node({ name: "sin-punto", extension: ".xlsx" }))).toBe("excel")
        expect(fileKind(node({ name: "foto.jpeg" }))).toBe("image")
    })

    it("lo desconocido es genérico", () => {
        expect(fileKind(node({ name: "datos.xyz" }))).toBe("generic")
        expect(fileKind(node({ name: "sin-extension" }))).toBe("generic")
    })

    it("lo creado en Lenio tiene un ícono por origen y no depende del nombre", () => {
        expect(fileKind(node({ origin: "lenio", name: "foto.png" }))).toBe("lenio-document")
        expect(fileKind(node({ type: "note", name: "Idea" }))).toBe("lenio-note")
        expect(fileKind(node({ type: "format", name: "Rúbrica" }))).toBe("lenio-format")
    })

    it("un archivo subido nunca es de Lenio aunque el tipo sea documento", () => {
        expect(isLenioNode(node({ origin: "upload" }))).toBe(false)
        expect(isLenioNode({ type: "folder", name: "Carpeta" })).toBe(false)
    })
})

describe("lenioFileName", () => {
    it("agrega .lenio una sola vez", () => {
        expect(lenioFileName("Planeación")).toBe("Planeación.lenio")
        expect(lenioFileName("Planeación.lenio")).toBe("Planeación.lenio")
        expect(lenioFileName("  ")).toBe("Sin nombre.lenio")
    })
})

describe("displayName", () => {
    it("solo lo creado en Lenio lleva .lenio", async () => {
        const { displayName } = await import("./file-kind")
        expect(displayName({ type: "format", name: "Rúbrica" })).toBe("Rúbrica.lenio")
        expect(displayName({ type: "document", name: "Informe.pdf", origin: "upload" })).toBe("Informe.pdf")
    })
})
