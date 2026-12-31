"use client"

import React, { useMemo, useState } from "react"
import { ChevronLeft, ChevronRight, Search } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { useClases } from "@/hooks/classes/use-clases"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { MissingClassesNotice } from "@/components/application/academic/workload/missing-classes-notice"
import { ListEmptyState } from "@/components/application/layouts"
import { CalendarYearIcon } from "@/components/application/icons/calendar-year-icon"
import { PencilCaseIcon } from "@/components/application/icons/pencil-case-icon"
import { useClassesViewStore } from "@/store/classes-view-store"
import ClassRowDetails from "./card-class-row-school"
import ListClassFilters, { ALL_GRADES, type ClassSort, type ClassStatusFilter } from "./list-class-filters"
import { NewClassTrigger } from "./new-class-trigger"
import { ReopeningRequests } from "./reopening-requests"

// Doce tarjetas llenan filas completas con dos, tres o cuatro columnas
const PAGE_SIZE = { grid: 12, list: 10 }
const GRID_CLASS = "grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-4"

function normalize(text: string) {
    return text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
}

export default function ListClasses() {
    const { years, selectedYear, hasAcademicYear } = useActiveAcademicYear()
    // Las clases se piden del año elegido: cada año tiene las suyas.
    const [yearFilter, setYearFilter] = useState<string | null>(null)
    // Sin año activo ni elegido, se muestra el año en planeación más reciente. En un espacio personal, su primera clase lo activa.
    const latestPlanningYear = [...years].filter((y) => y.status === "planning").sort((x, y) => y.yearNumber - x.yearNumber)[0]
    const year = yearFilter ?? selectedYear?.id ?? latestPlanningYear?.id ?? ""
    const yearNumber = years.find((y) => y.id === year)?.yearNumber ?? null
    const { data, isLoading } = useClases({ academicYearPublicId: year || undefined, includeArchived: true, enabled: Boolean(year) || !hasAcademicYear })
    // Un cargo del colegio o un director de curso también consultan clases de otros docentes.
    const isInstitutional = useIsInstitutionalWorkspace()
    const { data: school } = useClases({ academicYearPublicId: year || undefined, includeArchived: true, wholeSchool: true, enabled: isInstitutional && Boolean(year) })
    const [scope, setScope] = useState<"mine" | "consult">("mine")

    const [search, setSearch] = useState("")
    const [grade, setGrade] = useState(ALL_GRADES)
    const [sort, setSort] = useState<ClassSort>("name-asc")
    const [status, setStatus] = useState<ClassStatusFilter>("all")
    const [page, setPage] = useState(1)
    const view = useClassesViewStore((state) => state.view)

    const toConsult = useMemo(() => {
        const mine = new Set((data?.items ?? []).map((c) => c.id))
        return (school?.items ?? []).filter((c) => !mine.has(c.id)).map((c) => ({ ...c, canEdit: false }))
    }, [data, school])

    const allClases = useMemo(() => {
        const items = scope === "consult" ? toConsult : (data?.items ?? [])
        // Las activas primero, luego las archivadas.
        return [...items.filter((c) => c.estado === "activa"), ...items.filter((c) => c.estado === "archivada")]
    }, [data, scope, toConsult])

    const archivedCount = useMemo(() => allClases.filter((c) => c.estado === "archivada").length, [allClases])

    const visibleClases = useMemo(() => {
        const query = normalize(search.trim())
        const filtered = allClases.filter((c) => {
            if (grade !== ALL_GRADES && c.grado !== grade) return false
            if (status === "active" && c.estado !== "activa") return false
            if (status === "archived" && c.estado !== "archivada") return false
            if (!query) return true
            return normalize(`${c.nombre} ${c.area ?? ""}`).includes(query)
        })
        const byName = (a: string, b: string) => a.localeCompare(b, "es")
        const sorted = [...filtered].sort((a, b) => {
            if (sort === "name-desc") return byName(b.nombre, a.nombre)
            if (sort === "students-desc") return (b.cantidadEstudiantes ?? 0) - (a.cantidadEstudiantes ?? 0)
            return byName(a.nombre, b.nombre)
        })
        // Se mantiene a las archivadas al final, sin importar el orden elegido.
        return [...sorted.filter((c) => c.estado === "activa"), ...sorted.filter((c) => c.estado !== "activa")]
    }, [allClases, search, grade, sort, status])

    // Cada vez que cambia un filtro se vuelve a la primera página.
    const withReset = <T,>(setter: (value: T) => void) => (value: T) => {
        setter(value)
        setPage(1)
    }

    if (isLoading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-10 w-full rounded-lg" />
                {view === "grid" ? (
                    <div className={GRID_CLASS}>
                        {[0, 1, 2].map((i) => (
                            <Skeleton key={i} className="h-48 rounded-xl" />
                        ))}
                    </div>
                ) : (
                    <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="flex items-center gap-4 p-4">
                                <Skeleton className="size-12 shrink-0 rounded-lg" />
                                <div className="flex-1 space-y-2">
                                    <Skeleton className="h-4 w-1/3" />
                                    <Skeleton className="h-3 w-1/4" />
                                </div>
                                <Skeleton className="h-10 w-32 rounded-lg" />
                            </div>
                        ))}
                    </div>
                )}
            </div>
        )
    }

    if (!hasAcademicYear) {
        return (
            <ListEmptyState
                illustration={<CalendarYearIcon />}
                title="Primero, crea tu año escolar"
                description="Con tu año escolar listo podrás crear tus clases y organizar todo en un solo lugar."
                action={
                    <NewClassTrigger>
                        <Button className="h-10 px-5 text-sm">Crear año escolar</Button>
                    </NewClassTrigger>
                }
            />
        )
    }

    const scopeTabs = toConsult.length > 0 && (
        <Tabs value={scope} onValueChange={(v) => withReset(setScope)(v as typeof scope)}>
            <TabsList>
                <TabsTrigger value="mine">Mis clases</TabsTrigger>
                <TabsTrigger value="consult">Para consultar</TabsTrigger>
            </TabsList>
        </Tabs>
    )

    if (allClases.length === 0) {
        return (
            <div className="space-y-4">
                <ReopeningRequests />
                {scopeTabs}
                <MissingClassesNotice yearId={year || undefined} />
                <ListEmptyState
                    illustration={<PencilCaseIcon />}
                    title={yearNumber ? `Aún no tienes clases en ${yearNumber}` : "Aún no tienes clases"}
                    description="Crea la primera y empieza a organizar a tus estudiantes, tareas y anuncios."
                    action={
                        <NewClassTrigger>
                            <Button className="h-10 px-5 text-sm">Crear mi primera clase</Button>
                        </NewClassTrigger>
                    }
                />
            </div>
        )
    }

    const isFiltering = search.trim() !== "" || grade !== ALL_GRADES || status !== "all"
    const totalPages = Math.max(1, Math.ceil(visibleClases.length / PAGE_SIZE[view]))
    const currentPage = Math.min(page, totalPages)
    const firstIndex = (currentPage - 1) * PAGE_SIZE[view]
    const pageClases = visibleClases.slice(firstIndex, firstIndex + PAGE_SIZE[view])
    const summary = isFiltering
        ? `${visibleClases.length} de ${allClases.length} clases`
        : allClases.length === 1
          ? "1 clase"
          : `${allClases.length} clases`

    return (
        <div className="@container space-y-6">
            <ReopeningRequests />
            {scopeTabs}
            <ListClassFilters
                year={year}
                onYearChange={withReset(setYearFilter)}
                search={search}
                onSearchChange={withReset(setSearch)}
                grade={grade}
                onGradeChange={withReset(setGrade)}
                sort={sort}
                onSortChange={withReset(setSort)}
                status={status}
                onStatusChange={withReset(setStatus)}
                archivedCount={archivedCount}
                summary={<span aria-live="polite">{summary}</span>}
            />

            {visibleClases.length === 0 ? (
                <ListEmptyState
                    illustration={<Search className="size-10" />}
                    title={status === "archived" && !search.trim() && grade === ALL_GRADES ? "No tienes clases archivadas" : "No encontramos clases con eso"}
                    description={status === "archived" && !search.trim() && grade === ALL_GRADES ? "Las clases que archives aparecerán aquí y podrás restaurarlas." : "Prueba con otro nombre o cambia los filtros."}
                    action={
                        <Button
                            variant="outline"
                            className="h-10 px-5 text-sm"
                            onClick={() => {
                                setSearch("")
                                setGrade(ALL_GRADES)
                                setStatus("all")
                                setPage(1)
                            }}
                        >
                            Limpiar filtros
                        </Button>
                    }
                />
            ) : (
                <>
                    <ul className={view === "grid" ? GRID_CLASS : "divide-y divide-border overflow-hidden rounded-lg border border-border bg-card"}>
                        {pageClases.map((clase) => (
                            <ClassRowDetails key={clase.id} clase={clase} view={view} />
                        ))}
                    </ul>

                    {visibleClases.length > PAGE_SIZE[view] && (
                        <nav
                            aria-label="Paginación de clases"
                            className="flex flex-wrap items-center justify-between gap-3"
                        >
                            <p className="text-sm text-muted-foreground">
                                Mostrando {firstIndex + 1} a {firstIndex + pageClases.length} de {visibleClases.length}
                            </p>
                            <div className="flex items-center gap-3">
                                <span className="text-sm text-muted-foreground">
                                    Página {currentPage} de {totalPages}
                                </span>
                                <Button
                                    variant="outline"
                                    className="h-10 gap-1.5 px-3 text-sm"
                                    disabled={currentPage === 1}
                                    onClick={() => setPage(currentPage - 1)}
                                >
                                    <ChevronLeft className="size-4" />
                                    Anterior
                                </Button>
                                <Button
                                    variant="outline"
                                    className="h-10 gap-1.5 px-3 text-sm"
                                    disabled={currentPage === totalPages}
                                    onClick={() => setPage(currentPage + 1)}
                                >
                                    Siguiente
                                    <ChevronRight className="size-4" />
                                </Button>
                            </div>
                        </nav>
                    )}
                </>
            )}
        </div>
    )
}
