import type { QualityDocumentProcess, QualityProcess } from "@/types/quality"
import type { QualityProfile, QualityProfileItem, QualityProfileItemPayload, QualityProfileSection } from "@/types/quality-profile"
import { PROCESS_KIND_LABEL } from "./quality"

interface SectionInfo {
    key: keyof QualityProfile
    title: string
    hint: string
    placeholder: string
    /** Cómo se nombra al otro lado. Solo en entradas y salidas. */
    connection?: "De" | "Para"
}

export const PROFILE_SECTIONS: Record<QualityProfileSection, SectionInfo> = {
    Input: { key: "inputs", title: "Entradas", hint: "Lo que el proceso necesita para empezar y quién se lo entrega.", placeholder: "Lista de matriculados", connection: "De" },
    Activity: { key: "activities", title: "Actividades", hint: "Lo que se hace, en orden.", placeholder: "Planear las clases" },
    Output: { key: "outputs", title: "Salidas", hint: "Lo que el proceso entrega y quién lo recibe.", placeholder: "Informe de periodo", connection: "Para" },
    Resource: { key: "resources", title: "Recursos", hint: "Personas, espacios y herramientas que necesita.", placeholder: "Laboratorio de ciencias" },
    Requirement: { key: "requirements", title: "Requisitos", hint: "Leyes y normas que debe cumplir. De una norma ISO, escribe el numeral y tu explicación, no su texto.", placeholder: "ISO 21001, numeral 8.5: cómo enseñamos" },
}

export const MAX_PROFILE_LINES = 40

/** Una línea mientras se edita. `other` indica que se escribe a mano de quién viene o para quién es. */
export interface ProfileLine {
    id: string
    text: string
    processId: string | null
    other: boolean
    party: string
    externalDocumentId: string | null
}

export const emptyLine = (id: string): ProfileLine => ({ id, text: "", processId: null, other: false, party: "", externalDocumentId: null })

/** Las líneas propias. Lo que anotó otro proceso se cambia en su ficha. */
export function linesFrom(items: QualityProfileItem[]): ProfileLine[] {
    return items
        .filter((item) => !item.isFromOther)
        .map((item, index) => ({
            id: `saved-${index}`,
            text: item.text,
            processId: item.process?.publicId ?? null,
            other: item.party !== null,
            party: item.party ?? "",
            externalDocumentId: item.externalDocument?.publicId ?? null,
        }))
}

/** Lo que se guarda. Las líneas en blanco no cuentan. */
export function linesToSave(lines: ProfileLine[]): QualityProfileItemPayload[] {
    return lines
        .filter((line) => line.text.trim() || line.externalDocumentId)
        .map((line) => ({
            text: line.text.trim(),
            processId: line.other ? null : line.processId,
            party: line.other ? line.party.trim() || null : null,
            externalDocumentId: line.externalDocumentId,
        }))
}

export function moveLine(lines: ProfileLine[], index: number, step: -1 | 1): ProfileLine[] {
    const target = index + step
    if (target < 0 || target >= lines.length) return lines
    const next = [...lines]
    ;[next[index], next[target]] = [next[target]!, next[index]!]
    return next
}

/** Los niveles que contiene un proceso, a cualquier profundidad. */
export function processesBelow(processes: QualityProcess[], processId: string): Map<string, QualityProcess> {
    const below = new Map<string, QualityProcess>()
    const add = (parentId: string) =>
        processes
            .filter((p) => p.parentPublicId === parentId)
            .forEach((p) => {
                below.set(p.publicId, p)
                add(p.publicId)
            })
    add(processId)
    return below
}

/** De dónde viene un documento que se muestra en un nivel. Vacío si es de ese mismo proceso. */
export function documentOrigin(places: QualityDocumentProcess[], processId: string, below: Map<string, QualityProcess>): string | null {
    const main = places.find((p) => p.isMain)
    if (main?.publicId === processId) return null
    const container = main && below.get(main.publicId)
    if (container) return `${PROCESS_KIND_LABEL[container.kind]}: ${container.name}`
    const related = places.some((p) => p.publicId === processId) ? undefined : places.find((p) => below.has(p.publicId))
    return [related ? `Relacionado con ${related.name}` : "Relacionado", main && `es de ${main.name}`].filter(Boolean).join(", ")
}
