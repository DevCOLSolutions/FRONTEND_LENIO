import type { QualityDocumentProcess, QualityProcess } from "@/types/quality"
import type { QualitySearchFilters, QualitySearchStatus, QualitySearchType } from "@/types/quality-search"
import { buildQualityTree } from "./quality"
import { processOptions, type ProcessOptionGroup } from "./quality-documents"

export const SEARCH_TYPE_LABEL: Record<QualitySearchType, string> = { Own: "Documentos del colegio", External: "Documentos externos", Record: "Registros" }

export const SEARCH_STATUS_LABEL: Record<QualitySearchStatus, string> = {
    Current: "Vigentes",
    Draft: "Borradores",
    InReview: "En revisión",
    Returned: "Devueltos",
    ReviewDue: "Por volver a revisar",
    Retired: "Retirados",
}

/** Los registros no se mezclan con la lista de documentos: aparecen al escribir algo o al pedirlos. No tienen estado. */
export const showsRecords = (filters: QualitySearchFilters) => !filters.status && (filters.type === "Record" || (!filters.type && Boolean(filters.text)))

export const SEARCH_PAGE = 50
/** Lo máximo que entrega la API. */
export const SEARCH_MAX = 500

/** Cómo se escribe la búsqueda en la dirección. `all` la mantiene abierta aunque no haya texto ni filtros. */
const KEYS = { text: "q", processId: "in", type: "type", status: "status", all: "all" } as const

const known = <T extends string>(value: string | null, labels: Record<T, string>) => (value && Object.hasOwn(labels, value) ? (value as T) : null)

/** La búsqueda que dice la dirección, o vacío si no hay ninguna abierta. */
export function readSearch(params: URLSearchParams): QualitySearchFilters | null {
    if (!Object.values(KEYS).some((key) => params.has(key))) return null
    return {
        text: params.get(KEYS.text) ?? "",
        processId: params.get(KEYS.processId),
        type: known(params.get(KEYS.type), SEARCH_TYPE_LABEL),
        status: known(params.get(KEYS.status), SEARCH_STATUS_LABEL),
    }
}

/** La dirección con esa búsqueda, o sin ninguna. Conserva lo demás, como el proceso elegido. */
export function writeSearch(params: URLSearchParams, filters: QualitySearchFilters | null): string {
    const next = new URLSearchParams(params)
    Object.values(KEYS).forEach((key) => next.delete(key))
    if (filters) {
        if (filters.text.trim()) next.set(KEYS.text, filters.text.trim())
        if (filters.processId) next.set(KEYS.processId, filters.processId)
        if (filters.type) next.set(KEYS.type, filters.type)
        if (filters.status) next.set(KEYS.status, filters.status)
        if (!readSearch(next)) next.set(KEYS.all, "1")
    }
    return next.toString()
}

/** Los procesos para filtrar. A diferencia de guardar un documento, aquí se puede elegir un macroproceso completo. */
export function processFilterOptions(processes: QualityProcess[]): ProcessOptionGroup[] {
    return buildQualityTree(processes).map((group) => {
        const [inside] = processOptions([group, ...group.children, ...group.children.flatMap((process) => process.children)])
        return { label: group.code ? `${group.code} · ${group.name}` : group.name, options: [{ publicId: group.publicId, label: `${group.name} (todo)` }, ...(inside?.options ?? [])] }
    })
}

/** En qué proceso está un documento encontrado. */
export const placeName = (processes: QualityDocumentProcess[]): string | null => (processes.find((p) => p.isMain) ?? processes[0])?.name ?? null

export const countLabel = (total: number) => (total === 0 ? "Ningún documento coincide" : total === 1 ? "1 documento" : `${total} documentos`)

/** Lo que lleva la página de un documento para poder volver a la búsqueda de donde se abrió. */
export const RETURN_KEY = "from"
export const withReturn = (href: string, search: string) => `${href}?${new URLSearchParams({ [RETURN_KEY]: search })}`
