"use client"

import { List, Map as MapIcon, Search, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@workspace/ui/components/input-group"
import { useQualitySearchState } from "@/hooks/quality/use-quality-search"
import { QualitySearchFilters } from "./quality-search-filters"
import { QualitySearchResults } from "./quality-search-results"

interface FinderProps {
    /** Administra la calidad: también filtra por estado. */
    manages?: boolean
    onSelectProcess: (publicId: string) => void
    /** Lo que se ve cuando no se busca nada. */
    children: React.ReactNode
}

/** El buscador de Quality. Mientras se busca, los resultados ocupan el lugar del mapa. */
export function QualityFinder({ manages = false, onSelectProcess, children }: FinderProps) {
    const { filters, text, setText, setFilters, close } = useQualitySearchState()

    return (
        <>
            <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                    <InputGroup className="min-w-56 flex-1 bg-card">
                        <InputGroupAddon>
                            <Search />
                        </InputGroupAddon>
                        <InputGroupInput
                            value={text}
                            maxLength={100}
                            aria-label="Buscar en Quality"
                            placeholder="Buscar por nombre o código"
                            onChange={(e) => setText(e.target.value)}
                            onKeyDown={(e) => e.key === "Escape" && close()}
                        />
                        {text && (
                            <InputGroupAddon align="inline-end">
                                <InputGroupButton size="icon-xs" aria-label="Borrar la búsqueda" onClick={() => setText("")}>
                                    <X />
                                </InputGroupButton>
                            </InputGroupAddon>
                        )}
                    </InputGroup>
                    {filters ? (
                        <Button variant="outline" onClick={close}>
                            <MapIcon className="size-4" />
                            Volver a los procesos
                        </Button>
                    ) : (
                        <Button variant="outline" onClick={() => setFilters({})}>
                            <List className="size-4" />
                            Todos los documentos
                        </Button>
                    )}
                </div>
                {filters && <QualitySearchFilters filters={filters} manages={manages} onChange={setFilters} />}
            </div>
            {filters ? (
                <QualitySearchResults
                    filters={filters}
                    onSelectProcess={(publicId) => {
                        close()
                        onSelectProcess(publicId)
                    }}
                />
            ) : (
                children
            )}
        </>
    )
}
