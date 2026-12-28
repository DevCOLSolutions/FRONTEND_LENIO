import { useEffect, useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { queryKeys } from "@/lib/query-keys"
import { readSearch, RETURN_KEY, writeSearch } from "@/lib/quality-search"
import type { QualitySearchFilters, QualitySearchResult } from "@/types/quality-search"
import { useActiveWorkspaceId } from "./use-quality"

const TYPING_PAUSE_MS = 300
const NO_FILTERS: QualitySearchFilters = { text: "", processId: null, type: null, status: null }

/** Lo que se busca va en la dirección: al volver de un documento, la búsqueda sigue ahí. */
export function useQualitySearchState() {
    const params = useSearchParams()
    const pathname = usePathname()
    const filters = readSearch(params)
    const current = filters?.text ?? ""
    const [text, setText] = useState(current)

    const write = (next: QualitySearchFilters | null) => {
        const query = writeSearch(new URLSearchParams(window.location.search), next)
        // Solo cambia la dirección: no hace falta volver a pedir la página
        window.history.replaceState(null, "", query ? `${pathname}?${query}` : pathname)
    }

    useEffect(() => {
        if (text.trim() === current) return
        const timer = setTimeout(() => {
            const other = filters ?? NO_FILTERS
            const isOnlyText = !text.trim() && !other.processId && !other.type && !other.status
            write(isOnlyText ? null : { ...other, text })
        }, TYPING_PAUSE_MS)
        return () => clearTimeout(timer)
        // Solo espera a que la persona deje de escribir
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [text, current])

    return {
        filters,
        text,
        setText,
        setFilters: (change: Partial<QualitySearchFilters>) => write({ ...NO_FILTERS, ...filters, text, ...change }),
        close: () => {
            setText("")
            write(null)
        },
    }
}

export function useQualitySearch(filters: QualitySearchFilters, take: number) {
    const workspaceId = useActiveWorkspaceId()
    return useQuery({
        queryKey: queryKeys.quality.search(workspaceId, filters, take),
        queryFn: () =>
            apiClient.get<QualitySearchResult>("/quality/search", {
                workspaceId,
                params: {
                    take,
                    text: filters.text || undefined,
                    processId: filters.processId ?? undefined,
                    type: filters.type ?? undefined,
                    status: filters.status ?? undefined,
                },
            }),
        enabled: Boolean(workspaceId) && filters.type !== "Record",
        placeholderData: keepPreviousData,
    })
}

/** El «volver» de la página de un documento: a la búsqueda de donde se abrió o, si no, a su proceso. */
export function useQualityReturn(nanoId: string, process: { publicId: string; name: string } | undefined) {
    const router = useRouter()
    const search = useSearchParams().get(RETURN_KEY)
    const query = search ?? (process ? `process=${process.publicId}&tab=documents` : "")
    return {
        goBack: () => router.push(`/w/${nanoId}/quality${query ? `?${query}` : ""}`),
        backLabel: search ? "Resultados de la búsqueda" : (process?.name ?? "Mapa de procesos"),
    }
}
