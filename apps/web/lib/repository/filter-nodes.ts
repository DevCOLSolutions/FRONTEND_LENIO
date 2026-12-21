import { normalizeText } from "@/lib/normalizeText"
import type { RepoNode } from "@/types/RepoNode"

export type SortBy = "name-asc" | "name-desc" | "date" | "size"
/** `archived` no filtra por tipo: pide al servidor los documentos archivados de todo el repositorio. */
export type TypeFilter = "all" | "folder" | "document" | "note" | "format" | "archived"

interface FilterOptions {
    search: string
    typeFilter: TypeFilter
    sortBy: SortBy
}

/** Filtra por tipo y búsqueda, y ordena. Las carpetas siempre van primero. */
export function filterAndSortNodes(nodes: RepoNode[], { search, typeFilter, sortBy }: FilterOptions): RepoNode[] {
    const query = normalizeText(search.trim())
    const result = nodes.filter((node) => {
        if (typeFilter !== "all" && typeFilter !== "archived" && node.type !== typeFilter) return false
        return !query || normalizeText(node.name).includes(query)
    })

    return result.sort((a, b) => {
        if (a.type === "folder" && b.type !== "folder") return -1
        if (a.type !== "folder" && b.type === "folder") return 1

        switch (sortBy) {
            case "name-asc":
                return a.name.localeCompare(b.name, "es")
            case "name-desc":
                return b.name.localeCompare(a.name, "es")
            case "date":
                return new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
            case "size":
                return (b.size ?? 0) - (a.size ?? 0)
            default:
                return 0
        }
    })
}
