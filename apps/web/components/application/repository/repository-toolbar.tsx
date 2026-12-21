"use client"

import type { ReactNode } from "react"
import { LayoutGrid, List, RefreshCw, Search } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ButtonGroup } from "@workspace/ui/components/button-group"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import type { ViewMode } from "@/context/context-repository"
import RepositoryFilters, { type SortBy, type TypeFilter } from "./repository-filters"

interface RepositoryToolbarProps {
    search: string
    onSearchChange: (value: string) => void
    sortBy: SortBy
    onSortByChange: (value: SortBy) => void
    typeFilter: TypeFilter
    onTypeFilterChange: (value: TypeFilter) => void
    view: ViewMode
    onViewChange: (value: ViewMode) => void
    onRefresh: () => void
    isLoading: boolean
    /** Ofrece el filtro de documentos archivados (solo el repositorio general). */
    showArchived?: boolean
    /** Controles antes de la búsqueda (por ejemplo, el menú de crear). */
    leading?: ReactNode
    /** Información al final de la barra (por ejemplo, el espacio usado). */
    trailing?: ReactNode
}

/** Barra del repositorio, la misma en el repositorio y en los archivos de una clase. Todos los controles miden lo mismo. */
export default function RepositoryToolbar({
    search,
    onSearchChange,
    sortBy,
    onSortByChange,
    typeFilter,
    onTypeFilterChange,
    view,
    onViewChange,
    onRefresh,
    isLoading,
    showArchived,
    leading,
    trailing,
}: RepositoryToolbarProps) {
    return (
        <div className="flex shrink-0 flex-wrap items-center gap-3">
            {leading}

            <div className="relative min-w-40 max-w-64 flex-1">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Buscar archivos"
                    aria-label="Buscar archivos"
                    className="pl-9"
                />
            </div>

            <RepositoryFilters
                sortBy={sortBy}
                setSortBy={onSortByChange}
                typeFilter={typeFilter}
                setTypeFilter={onTypeFilterChange}
                showArchived={showArchived}
            />

            <div className="ml-auto flex items-center gap-2">
                {trailing}

                <Button
                    variant="ghost"
                    className="size-10 p-0 text-muted-foreground"
                    onClick={onRefresh}
                    title="Actualizar"
                    aria-label="Actualizar archivos"
                >
                    <RefreshCw className={cn("size-4", isLoading && "animate-spin")} />
                </Button>

                <ButtonGroup>
                    <Button
                        variant="outline"
                        className={cn("size-10 rounded-r-none p-0", view === "list" && "bg-accent")}
                        onClick={() => onViewChange("list")}
                        title="Ver como lista"
                        aria-label="Ver como lista"
                        aria-pressed={view === "list"}
                    >
                        <List className="size-4" />
                    </Button>
                    <Button
                        variant="outline"
                        className={cn("size-10 rounded-l-none border-l p-0", view === "grid" && "bg-accent")}
                        onClick={() => onViewChange("grid")}
                        title="Ver como cuadrícula"
                        aria-label="Ver como cuadrícula"
                        aria-pressed={view === "grid"}
                    >
                        <LayoutGrid className="size-4" />
                    </Button>
                </ButtonGroup>
            </div>
        </div>
    )
}
