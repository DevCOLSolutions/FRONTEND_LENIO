import React from 'react'
import { Button } from '@workspace/ui/components/button'
import { CalendarClock, ListFilter, Search, X } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@workspace/ui/components/select'

export type SortOption = "name-asc" | "name-desc" | "apellido-asc" | "promedio" | "asistencia"
export type StatusFilter = "todos" | "activos" | "inactivos" | "trasladados"

import {
    isPeriodActiveDate,
    findCurrentAcademicPeriod,
    type BaseAcademicPeriod,
} from "@/lib/academic-periods"

export { isPeriodActiveDate, findCurrentAcademicPeriod }
export type AcademicPeriodOption = BaseAcademicPeriod & { id: string; name: string }

export interface ClassStudentsFiltersProps {
    search: string
    setSearch: (search: string) => void
    desempeno: string
    setDesempeno: (desempeno: string) => void
    sortBy: SortOption
    setSortBy: (sortBy: SortOption) => void
    estado: StatusFilter
    setEstado: (estado: StatusFilter) => void
    selectedPeriodId: string
    setSelectedPeriodId: (periodId: string) => void
    periods: AcademicPeriodOption[]
    hasActiveFilters?: boolean
    onResetFilters?: () => void
}

const desempenoOptions: { key: string; label: string; dotColor?: string }[] = [
    { key: "todos", label: "Todos los desempeños" },
    { key: "superior", label: "Superior", dotColor: "bg-success" },
    { key: "alto", label: "Alto", dotColor: "bg-info" },
    { key: "basico", label: "Básico", dotColor: "bg-warning" },
    { key: "bajo", label: "Bajo", dotColor: "bg-destructive" },
]

const estadoOptions: { value: StatusFilter; label: string }[] = [
    { value: "todos", label: "Todos" },
    { value: "activos", label: "Solo activos" },
    { value: "inactivos", label: "Solo inactivos" },
    { value: "trasladados", label: "Trasladados" },
]

const sortOptions: { value: SortOption; label: string }[] = [
    { value: "apellido-asc", label: "Apellido (A-Z)" },
    { value: "name-asc", label: "Nombre (A-Z)" },
    { value: "name-desc", label: "Nombre (Z-A)" },
    { value: "promedio", label: "Mayor promedio" },
]

const ClassStudentsFilters = ({
    search,
    setSearch,
    desempeno,
    setDesempeno,
    sortBy,
    setSortBy,
    estado,
    setEstado,
    selectedPeriodId,
    setSelectedPeriodId,
    periods = [],
    hasActiveFilters = false,
    onResetFilters,
}: ClassStudentsFiltersProps) => {
    // Cuántos filtros están cambiados, para que se note sin abrir el menú
    const count = [estado !== "todos", (desempeno || "todos").toLowerCase() !== "todos", sortBy !== "apellido-asc"].filter(Boolean).length

    return (
        <>
            <InputGroup className="min-w-40 max-w-64 flex-1">
                <InputGroupInput
                    placeholder="Buscar"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <InputGroupAddon>
                    <Search className="size-4" />
                </InputGroupAddon>
                {search && (
                    <InputGroupAddon align="inline-end">
                        <button
                            type="button"
                            onClick={() => setSearch("")}
                            className="p-0.5 text-muted-foreground hover:text-foreground"
                            aria-label="Borrar búsqueda"
                        >
                            <X className="size-4" />
                        </button>
                    </InputGroupAddon>
                )}
            </InputGroup>

            <Select value={selectedPeriodId} onValueChange={setSelectedPeriodId} disabled={periods.length === 0}>
                <SelectTrigger className="w-auto min-w-40" aria-label="Periodo de evaluación">
                    <CalendarClock className="size-4 shrink-0 text-muted-foreground" />
                    <SelectValue placeholder={periods.length === 0 ? "Sin periodos" : "Periodo"} />
                </SelectTrigger>
                <SelectContent>
                    {periods.map((p) => (
                        <SelectItem key={p.id} value={p.id}>
                            {p.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button type="button" variant="outline" className="h-10">
                        <ListFilter className="size-4" />
                        Filtros
                        {count > 0 && (
                            <span className="rounded-full bg-muted px-1.5 text-xs tabular-nums">{count}</span>
                        )}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel>Estado</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={estado} onValueChange={(v) => setEstado(v as StatusFilter)}>
                        {estadoOptions.map((o) => (
                            <DropdownMenuRadioItem key={o.value} value={o.value} onSelect={(e) => e.preventDefault()}>
                                {o.label}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Desempeño</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={(desempeno || "todos").toLowerCase()} onValueChange={setDesempeno}>
                        {desempenoOptions.map((d) => (
                            <DropdownMenuRadioItem key={d.key} value={d.key} onSelect={(e) => e.preventDefault()}>
                                {d.dotColor && <span className={`size-2 rounded-full ${d.dotColor}`} />}
                                {d.label}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                    <DropdownMenuSeparator />
                    <DropdownMenuLabel>Ordenar por</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                        {sortOptions.map((o) => (
                            <DropdownMenuRadioItem key={o.value} value={o.value} onSelect={(e) => e.preventDefault()}>
                                {o.label}
                            </DropdownMenuRadioItem>
                        ))}
                    </DropdownMenuRadioGroup>
                </DropdownMenuContent>
            </DropdownMenu>

            {hasActiveFilters && onResetFilters && (
                <Button type="button" variant="ghost" onClick={onResetFilters} className="h-10">
                    <X className="size-4" />
                    Limpiar
                </Button>
            )}
        </>
    )
}

export default ClassStudentsFilters
