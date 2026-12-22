import type { DocumentSummary } from "@/lib/builderTemplate/document-api"

/**
 * Lo que se puede elegir como formato de planeación: los documentos tipo formato del docente, publicados o no.
 * Los borradores también salen (quien acaba de crear uno espera verlo) y se publican al elegirlos.
 */
export function planningFormats(documents: DocumentSummary[]) {
    return documents
        .filter((d) => !d.archivado && (d.tipo ?? "formato") === "formato")
        .sort((a, b) => b.modificadoEn.localeCompare(a.modificadoEn))
}
