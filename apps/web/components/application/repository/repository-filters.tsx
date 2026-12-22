"use client"

import { ListFilter } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import type { SortBy, TypeFilter } from "@/lib/repository/filter-nodes"

export type { SortBy, TypeFilter }

const SORT_OPTIONS: { value: SortBy; label: string }[] = [
    { value: "name-asc", label: "Nombre (A a Z)" },
    { value: "name-desc", label: "Nombre (Z a A)" },
    { value: "date", label: "Modificados recientemente" },
    { value: "size", label: "Más pesados" },
]

const TYPE_OPTIONS: { value: TypeFilter; label: string }[] = [
    { value: "all", label: "Todos los tipos" },
    { value: "folder", label: "Carpetas" },
    { value: "document", label: "Documentos" },
    { value: "note", label: "Notas" },
    { value: "format", label: "Formatos" },
]

/** Solo el repositorio general lo ofrece: los archivados de Lenio Lab. */
const ARCHIVED_OPTION: { value: TypeFilter; label: string } = { value: "archived", label: "Archivados" }

type RepositoryFilterProps = {
    sortBy: SortBy
    setSortBy: (sortBy: SortBy) => void
    typeFilter: TypeFilter
    setTypeFilter: (typeFilter: TypeFilter) => void
    showArchived?: boolean
}

/** Orden y tipo en un solo menú; el botón se marca cuando hay un filtro distinto al de siempre. */
const RepositoryFilters = ({ sortBy, setSortBy, typeFilter, setTypeFilter, showArchived = false }: RepositoryFilterProps) => {
    const active = typeFilter !== "all" || sortBy !== "name-asc"
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    className={`size-10 shrink-0 p-0 ${active ? "border-primary text-primary" : "text-muted-foreground"}`}
                    aria-label="Filtros y orden"
                    title="Filtros y orden"
                >
                    <ListFilter className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="text-xs text-muted-foreground">Ordenar por</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={sortBy} onValueChange={(v) => setSortBy(v as SortBy)}>
                    {SORT_OPTIONS.map((o) => (
                        <DropdownMenuRadioItem key={o.value} value={o.value} className="text-sm">
                            {o.label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuLabel className="text-xs text-muted-foreground">Mostrar</DropdownMenuLabel>
                <DropdownMenuRadioGroup value={typeFilter} onValueChange={(v) => setTypeFilter(v as TypeFilter)}>
                    {(showArchived ? [...TYPE_OPTIONS, ARCHIVED_OPTION] : TYPE_OPTIONS).map((o) => (
                        <DropdownMenuRadioItem key={o.value} value={o.value} className="text-sm">
                            {o.label}
                        </DropdownMenuRadioItem>
                    ))}
                </DropdownMenuRadioGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

export default RepositoryFilters
