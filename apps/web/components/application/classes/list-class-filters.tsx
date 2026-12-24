"use client"

import React, { useMemo } from "react"
import { ArrowUpDown, LayoutGrid, List, Search } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ButtonGroup } from "@workspace/ui/components/button-group"
import { cn } from "@workspace/ui/lib/utils"
import { useClassesViewStore } from "@/store/classes-view-store"
import { Input } from "@workspace/ui/components/input"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"

const VIEW_OPTIONS = [
    { value: "grid", label: "Ver como tarjetas", icon: LayoutGrid },
    { value: "list", label: "Ver como lista", icon: List },
] as const

export type ClassSort = "name-asc" | "name-desc" | "students-desc"
export const ALL_GRADES = "all"

/** Qué clases se ven según su estado: todas, solo las que están en uso o solo las archivadas. */
export type ClassStatusFilter = "all" | "active" | "archived"

interface ListClassFiltersProps {
    year: string
    onYearChange: (value: string) => void
    search: string
    onSearchChange: (value: string) => void
    grade: string
    onGradeChange: (value: string) => void
    sort: ClassSort
    onSortChange: (value: ClassSort) => void
    status: ClassStatusFilter
    onStatusChange: (value: ClassStatusFilter) => void
    /** Cuántas clases archivadas hay en el año elegido, para mostrarlo en el menú. */
    archivedCount: number
    /** Resumen (por ejemplo, cuántas clases hay); va al final de la barra, a la derecha. */
    summary?: React.ReactNode
}

/** Barra de herramientas de la lista de clases: búsqueda, año, grado y orden. Todos los campos miden lo mismo. */
export default function ListClassFilters({
    year,
    onYearChange,
    search,
    onSearchChange,
    grade,
    onGradeChange,
    sort,
    onSortChange,
    status,
    onStatusChange,
    archivedCount,
    summary,
}: ListClassFiltersProps) {
    const { years, hasAcademicYear } = useActiveAcademicYear()
    const view = useClassesViewStore((state) => state.view)
    const setView = useClassesViewStore((state) => state.setView)
    // Los grados vienen completos del currículo (los mismos que se ofrecen al crear una clase).
    const { data: curriculum } = useCurriculum()
    const grades = useMemo(
        () =>
            [...(curriculum?.gradeLevels ?? [])]
                .sort((a, b) => a.order - b.order),
        [curriculum?.gradeLevels]
    )

    const selectedYear = years.find((y) => y.id === year)
    const selectedIsCurrent = Boolean(selectedYear?.isCurrentActive || selectedYear?.status === "active")

    return (
        <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-40 max-w-56 flex-1">
                <Search
                    className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                    aria-hidden="true"
                />
                <Input
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Buscar clase"
                    aria-label="Buscar clases"
                    className="pl-9"
                />
            </div>

            <>
                {hasAcademicYear && (
                    <Select value={year} onValueChange={onYearChange}>
                        <Tooltip open={selectedIsCurrent ? undefined : false}>
                            <TooltipTrigger asChild>
                                <SelectTrigger className="shrink-0" aria-label="Año escolar">
                                    <SelectValue placeholder="Año escolar" />
                                </SelectTrigger>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" className="max-w-64">
                                Año actual. Solo puedes tener un año activo a la vez.
                            </TooltipContent>
                        </Tooltip>
                        <SelectContent>
                            <SelectGroup>
                                <SelectLabel className="text-xs text-muted-foreground">Año escolar</SelectLabel>
                                {years.map((y) => (
                                    <SelectItem key={y.id} value={y.id} className="text-sm">
                                        {y.name || y.yearNumber}
                                        {y.isCurrentActive || y.status === "active" ? " (Actual)" : ""}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                )}

                <Select value={status} onValueChange={(v) => onStatusChange(v as ClassStatusFilter)}>
                    <SelectTrigger className="shrink-0" aria-label="Filtrar por estado">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel className="text-xs text-muted-foreground">Estado</SelectLabel>
                            <SelectItem value="all" className="text-sm">Todas las clases</SelectItem>
                            <SelectItem value="active" className="text-sm">Activas</SelectItem>
                            <SelectItem value="archived" className="text-sm">Archivadas ({archivedCount})</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Select value={grade} onValueChange={onGradeChange}>
                    <SelectTrigger className="shrink-0" aria-label="Filtrar por grado">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectLabel className="text-xs text-muted-foreground">Grado</SelectLabel>
                            <SelectItem value={ALL_GRADES} className="text-sm">Todos los grados</SelectItem>
                            {grades.map((g) => (
                                <SelectItem key={g.id} value={g.name} className="text-sm">
                                    {g.name}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>

                <Select value={sort} onValueChange={(v) => onSortChange(v as ClassSort)}>
                    <SelectTrigger
                        className="size-10 shrink-0 justify-center px-0 [&>svg:last-child]:hidden"
                        aria-label="Ordenar clases"
                        title="Ordenar clases"
                    >
                        <ArrowUpDown className="size-4 text-muted-foreground" />
                    </SelectTrigger>
                    <SelectContent position="popper" align="end" sideOffset={4}>
                        <SelectGroup>
                            <SelectLabel className="text-xs text-muted-foreground">Ordenar por</SelectLabel>
                            <SelectItem value="name-asc" className="text-sm">Nombre (A a Z)</SelectItem>
                            <SelectItem value="name-desc" className="text-sm">Nombre (Z a A)</SelectItem>
                            <SelectItem value="students-desc" className="text-sm">Más estudiantes</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </>
            <div className="ml-auto flex items-center gap-3">
                {summary && <div className="text-sm text-muted-foreground">{summary}</div>}
                <ButtonGroup>
                    {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => (
                        <Button
                            key={value}
                            variant="outline"
                            className={cn("size-10 p-0", view === value && "bg-accent")}
                            onClick={() => setView(value)}
                            title={label}
                            aria-label={label}
                            aria-pressed={view === value}
                        >
                            <Icon className="size-4" />
                        </Button>
                    ))}
                </ButtonGroup>
            </div>
        </div>
    )
}
