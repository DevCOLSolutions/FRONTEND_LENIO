import type { RepoNode } from "@/types/RepoNode"

/** Tipos de archivo subido que tienen ícono propio. Lo demás es "generic". */
export type UploadKind = "pdf" | "word" | "excel" | "powerpoint" | "image" | "generic"
/** Lo creado dentro de Lenio, uno por origen. */
export type LenioKind = "lenio-document" | "lenio-note" | "lenio-format"
export type FileKind = UploadKind | LenioKind

/** Extensión con la que se muestra y se descarga lo creado en Lenio (es un JSON). */
export const LENIO_EXTENSION = "lenio"

const BY_EXTENSION: Record<string, UploadKind> = {
    pdf: "pdf",
    doc: "word", docx: "word", odt: "word", rtf: "word",
    xls: "excel", xlsx: "excel", csv: "excel", ods: "excel",
    ppt: "powerpoint", pptx: "powerpoint", odp: "powerpoint",
    jpg: "image", jpeg: "image", png: "image", gif: "image", webp: "image", svg: "image", heic: "image", bmp: "image",
}

function kindFromMime(mime: string): UploadKind | null {
    if (mime === "application/pdf") return "pdf"
    if (mime.startsWith("image/")) return "image"
    if (mime.includes("wordprocessingml") || mime === "application/msword" || mime.includes("opendocument.text") || mime === "application/rtf") return "word"
    if (mime.includes("spreadsheetml") || mime === "application/vnd.ms-excel" || mime.includes("opendocument.spreadsheet") || mime === "text/csv") return "excel"
    if (mime.includes("presentationml") || mime === "application/vnd.ms-powerpoint" || mime.includes("opendocument.presentation")) return "powerpoint"
    return null
}

export function extensionOf(name?: string | null, extension?: string | null): string {
    const raw = extension?.trim() || (name && name.includes(".") ? name.split(".").pop() : "") || ""
    return raw.replace(/^\./, "").toLowerCase()
}

type KindInput = Pick<RepoNode, "type" | "name"> & Partial<Pick<RepoNode, "mimeType" | "extension" | "origin">>

/** Si el nodo es algo creado en Lenio y no un archivo subido. */
export function isLenioNode(node: KindInput): boolean {
    if (node.type === "folder") return false
    if (node.origin) return node.origin === "lenio"
    return node.type === "note" || node.type === "format"
}

/** Qué ícono le toca a un archivo o documento. Primero el origen, luego el tipo MIME y al final la extensión. */
export function fileKind(node: KindInput): FileKind {
    if (isLenioNode(node)) {
        return node.type === "note" ? "lenio-note" : node.type === "format" ? "lenio-format" : "lenio-document"
    }
    const mime = (node.mimeType ?? "").toLowerCase()
    return kindFromMime(mime) ?? BY_EXTENSION[extensionOf(node.name, node.extension)] ?? "generic"
}

/** Nombre con el que se muestra o se descarga algo creado en Lenio: siempre termina en `.lenio`. */
export function lenioFileName(name: string): string {
    const clean = name.trim() || "Sin nombre"
    return clean.toLowerCase().endsWith(`.${LENIO_EXTENSION}`) ? clean : `${clean}.${LENIO_EXTENSION}`
}

/** Nombre tal como se muestra en las listas: lo creado en Lenio lleva `.lenio`, lo demás se deja igual. */
export function displayName(node: KindInput): string {
    return isLenioNode(node) ? lenioFileName(node.name) : node.name
}
