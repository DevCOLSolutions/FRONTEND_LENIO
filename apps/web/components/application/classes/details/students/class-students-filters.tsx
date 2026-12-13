import React from 'react'
import { Button } from '@workspace/ui/components/button'
import { CalendarClock, Search, X } from 'lucide-react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@workspace/ui/components/input-group'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@workspace/ui/components/select'

export type SortOption = "name-asc" | "name-desc" | "apellido-asc" | "promedio" | "asistencia"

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

const sortOptions: { value: SortOption; label: string }[] = [
    { value: "name-asc", label: "Nombre (A-Z)" },
    { value: "name-desc", label: "Nombre (Z-A)" },
    { value: "apellido-asc", label: "Apellido (A-Z)" },
    { value: "promedio", label: "Mayor promedio" },
]

const ClassStudentsFilters = ({
    search,
    setSearch,
    desempeno,
    setDesempeno,
    sortBy,
    setSortBy,
    selectedPeriodId,
    setSelectedPeriodId,
    periods = [],
    hasActiveFilters = false,
    onResetFilters,
}: ClassStudentsFiltersProps) => {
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

            <Select value={(desempeno || "todos").toLowerCase()} onValueChange={setDesempeno}>
                <SelectTrigger className="w-auto min-w-44" aria-label="Filtrar por desempeño">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {desempenoOptions.map((d) => (
                        <SelectItem key={d.key} value={d.key}>
                            {d.dotColor && <span className={`size-2 rounded-full ${d.dotColor}`} />}
                            {d.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={(val) => setSortBy(val as SortOption)}>
                <SelectTrigger className="w-auto min-w-44" aria-label="Ordenar por">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {sortOptions.map((o) => (
                        <SelectItem key={o.value} value={o.value}>
                            {o.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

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
