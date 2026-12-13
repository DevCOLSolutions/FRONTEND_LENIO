"use client"

import React, { useState, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import {
    Calendar,
    CalendarRange,
    CalendarPlus,
    Plus,
    CheckCircle2,
    Star,
    Trash2,
    Lock,
    Search,
    Filter,
    ChevronDown,
    ArrowUpDown,
    LayoutGrid,
    List,
    MoreHorizontal,
    Pencil,
    Archive,
    ArchiveRestore,
    Settings,
    RotateCcw,
    SlidersHorizontal,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import { Checkbox } from "@workspace/ui/components/checkbox"
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@workspace/ui/components/popover"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"
import type { AcademicYear } from "@/types/academic-year"
import { CreateAcademicYearDialog } from "./create-academic-year-dialog"
import { EditAcademicYearDialog } from "./edit-academic-year-dialog"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { Card, CardFooter, CardHeader } from "@workspace/ui/components/card"

interface AcademicYearsTableProps {
    onConfigureTemporality: (yearId: string) => void
}

type SortOption = "recent" | "oldest" | "name_asc" | "name_desc" | "active_first"

const SORT_LABELS: Record<SortOption, string> = {
    recent: "Año más reciente",
    oldest: "Año más antiguo",
    name_asc: "Nombre (A - Z)",
    name_desc: "Nombre (Z - A)",
    active_first: "Activos primero",
}

const YEAR_STATUS_OPTIONS = [
    { id: "active", label: "En curso" },
    { id: "planning", label: "En planeación" },
    { id: "closed", label: "Cerrado" },
    { id: "archived", label: "Archivado" },
]

const PERIOD_STATUS_OPTIONS = [
    { id: "open_period", label: "Con periodo abierto" },
    { id: "closed_period", label: "Sin periodos abiertos" },
]

function formatDate(dateStr: string | undefined): string {
    if (!dateStr) return "—"
    try {
        const parts = dateStr.split("-")
        const pYear = parts[0]
        const pMonth = parts[1]
        const pDay = parts[2]
        if (pYear && pMonth && pDay) {
            const months = [
                "enero",
                "febrero",
                "marzo",
                "abril",
                "mayo",
                "junio",
                "julio",
                "agosto",
                "septiembre",
                "octubre",
                "noviembre",
                "diciembre",
            ]
            const day = parseInt(pDay, 10)
            const monthIdx = parseInt(pMonth, 10) - 1
            return `${day} de ${months[monthIdx] || ""} de ${pYear}`
        }
        return dateStr
    } catch {
        return dateStr
    }
}

export function AcademicYearsTable({ onConfigureTemporality }: AcademicYearsTableProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()

    const {
        years,
        activeYear,
        isLoading,
        createYear,
        setActiveYear,
        updateYear,
        deleteYear,
    } = useAcademicYears()

    const [createDialogOpen, setCreateDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [editingYear, setEditingYear] = useState<AcademicYear | null>(null)
    const [search, setSearch] = useState("")
    const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
    const [sortBy, setSortBy] = useState<SortOption>("active_first")
    const [viewMode, setViewMode] = useState<"list" | "grid">("grid")
    const [showArchived, setShowArchived] = useState(false)
    const [recentlyCreatedId, setRecentlyCreatedId] = useState<string | null>(null)

    // Métricas rápidas
    const openPeriod = activeYear?.temporality?.periods?.find((p) => p.status === "open")
    const archivedCount = useMemo(() => years.filter((y) => y.status === "archived").length, [years])

    const toggleStatus = (id: string) => {
        setSelectedStatuses((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        )
    }

    const filteredYears = useMemo(() => {
        return years.filter((year) => {
            // Ocultar archivados por defecto salvo que showArchived sea true o el usuario haya filtrado por "archived"
            if (!showArchived && !selectedStatuses.includes("archived") && year.status === "archived") {
                return false
            }

            // Filtro de búsqueda
            if (search.trim()) {
                const q = search.toLowerCase().trim()
                const matchName = year.name.toLowerCase().includes(q)
                const matchYear = year.yearNumber.toString().includes(q)
                const matchCal = `calendario ${year.calendarType}`.toLowerCase().includes(q)
                if (!matchName && !matchYear && !matchCal) {
                    return false
                }
            }

            // Filtro por checkboxes de estado
            if (selectedStatuses.length > 0) {
                const selectedYearStatuses = selectedStatuses.filter((id) =>
                    YEAR_STATUS_OPTIONS.some((opt) => opt.id === id)
                )
                const selectedPeriodStatuses = selectedStatuses.filter((id) =>
                    PERIOD_STATUS_OPTIONS.some((opt) => opt.id === id)
                )

                if (selectedYearStatuses.length > 0) {
                    if (!selectedYearStatuses.includes(year.status)) {
                        return false
                    }
                }

                if (selectedPeriodStatuses.length > 0) {
                    const hasOpenPeriod = year.temporality?.periods?.some((p) => p.status === "open")
                    const matchOpen = selectedPeriodStatuses.includes("open_period") && hasOpenPeriod
                    const matchClosed = selectedPeriodStatuses.includes("closed_period") && !hasOpenPeriod
                    if (!matchOpen && !matchClosed) {
                        return false
                    }
                }
            }

            return true
        })
    }, [years, search, selectedStatuses])

    const sortedYears = useMemo(() => {
        const list = [...filteredYears]
        switch (sortBy) {
            case "recent":
                return list.sort((a, b) => {
                    const diff = b.yearNumber - a.yearNumber
                    if (diff !== 0) return diff
                    return (b.startDate || "").localeCompare(a.startDate || "")
                })
            case "oldest":
                return list.sort((a, b) => {
                    const diff = a.yearNumber - b.yearNumber
                    if (diff !== 0) return diff
                    return (a.startDate || "").localeCompare(b.startDate || "")
                })
            case "name_asc":
                return list.sort((a, b) =>
                    (a.name || "").localeCompare(b.name || "", undefined, { numeric: true, sensitivity: "base" })
                )
            case "name_desc":
                return list.sort((a, b) =>
                    (b.name || "").localeCompare(a.name || "", undefined, { numeric: true, sensitivity: "base" })
                )
            case "active_first":
                return list.sort((a, b) => {
                    if (a.isCurrentActive && !b.isCurrentActive) return -1
                    if (!a.isCurrentActive && b.isCurrentActive) return 1
                    if (a.status === "active" && b.status !== "active") return -1
                    if (a.status !== "active" && b.status === "active") return 1
                    return b.yearNumber - a.yearNumber
                })
            default:
                return list
        }
    }, [filteredYears, sortBy])

    const handleSetActive = async (year: AcademicYear) => {
        if (year.isCurrentActive) return
        const periodsCount = year.temporality?.periods?.length || 0
        if (periodsCount === 0) {
            sileo.error({
                title: "Sin periodos escolares",
                description: `El año lectivo ${year.name} no tiene periodos definidos. Debes configurar al menos un periodo antes de activarlo.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }
        try {
            await setActiveYear(year.id)
            sileo.success({
                title: `Año ${year.name} establecido como activo`,
                description: "Las clases, matrículas y evaluaciones ahora operan bajo este ciclo lectivo.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al activar el ciclo lectivo."
            sileo.error({
                title: "No se pudo activar el año",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    const handleCloseYear = async (year: AcademicYear) => {
        try {
            await updateYear(year.id, { status: "closed" })
            sileo.success({
                title: `Año ${year.name} cerrado`,
                description: "El ciclo lectivo ha sido cerrado y pasa a modo histórico.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al cerrar el ciclo lectivo."
            sileo.error({
                title: "No se pudo cerrar el año",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    const handleRevertToPlanning = async (year: AcademicYear) => {
        try {
            await updateYear(year.id, { status: "planning" })
            sileo.success({
                title: `Año ${year.name} regresado a planeación`,
                description: "El ciclo lectivo ha vuelto al estado de planeación y ya no está activo.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al revertir el ciclo lectivo a planeación."
            sileo.error({
                title: "No se pudo cambiar el estado",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    const handleDelete = async (year: AcademicYear) => {
        if (year.isCurrentActive) {
            sileo.error({
                title: "No se puede eliminar",
                description: "El año escolar activo no puede ser eliminado.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }
        try {
            await deleteYear(year.id)
            sileo.success({
                title: `Año ${year.name} eliminado`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "No se puede eliminar este año si tiene clases o matrículas asociadas."
            sileo.error({
                title: "No se pudo eliminar el año",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    const handleArchiveYear = async (year: AcademicYear) => {
        if (year.isCurrentActive) {
            sileo.error({
                title: "No se puede archivar el año activo",
                description: "Primero activa otro ciclo lectivo antes de archivar este.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }
        try {
            await updateYear(year.id, { status: "archived" })
            sileo.success({
                title: `Año ${year.name} archivado`,
                description: "El ciclo lectivo ha sido movido a archivados.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al archivar el año lectivo."
            sileo.error({
                title: "No se pudo archivar el año",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    const handleUnarchiveYear = async (year: AcademicYear) => {
        try {
            await updateYear(year.id, { status: "closed" })
            sileo.success({
                title: `Año ${year.name} desarchivado`,
                description: "El ciclo lectivo ha sido restaurado a modo histórico (cerrado).",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al desarchivar el año."
            sileo.error({
                title: "No se pudo desarchivar el año",
                description: msg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    if (!isLoading && years.length === 0) {
        return (
            <div className="space-y-6 mt-6">
                <div className="rounded-lg border border-border bg-card p-10 sm:p-14 text-center space-y-4 shadow-2xs">
                    <div className="size-12 rounded-lg border border-border bg-muted/30 text-muted-foreground flex items-center justify-center mx-auto">
                        <CalendarPlus className="size-6 text-foreground/80 stroke-[1.5]" />
                    </div>
                    <div className="space-y-1.5 max-w-sm mx-auto">
                        <h3 className="text-sm font-semibold text-foreground">
                            No hay años escolares registrados
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Crea el primer ciclo escolar para comenzar a estructurar el régimen de calendario, los periodos evaluativos y las clases de la institución.
                        </p>
                    </div>
                    <div className="pt-1">
                        <Button
                            size="sm"
                            onClick={() => setCreateDialogOpen(true)}
                            className="h-8 text-xs gap-1.5 px-3.5 cursor-pointer shadow-none"
                        >
                            <Plus className="size-3.5" />
                            <span>Nuevo año escolar</span>
                        </Button>
                    </div>
                </div>

                {/* Modal de Creación */}
                <CreateAcademicYearDialog
                    open={createDialogOpen}
                    onOpenChange={setCreateDialogOpen}
                    onCreate={async (payload) => {
                        const created = await createYear(payload)
                        if (created?.id) {
                            setRecentlyCreatedId(created.id)
                            setSearch("")
                        }
                    }}
                />
            </div>
        )
    }

    return (
        <div className="space-y-6 mt-6">

            {/* Barra de herramientas: Búsqueda, Filtros de estado, Ordenamiento, Vistas y Nuevo año */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                {/* Izquierda: Buscador + Filtro Estados + Organizar por */}
                <div className="flex items-center gap-2 flex-1 flex-wrap">
                    {/* 1. Barra para buscar años académicos */}
                    <div className="relative w-64 max-w-full">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground pointer-events-none" />
                        <Input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Buscar año escolar..."
                            className="pl-8 pr-2 bg-background"
                        />
                    </div>

                    {/* 2. Botón de Estados con Checkboxes (Popover shadcn) */}
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 text-xs gap-1.5 cursor-pointer font-normal "
                            >
                                <Filter className="size-3.5 " />
                                <span>Estado</span>
                                {selectedStatuses.length > 0 && (
                                    <Badge
                                        variant="secondary"
                                        className="h-4 min-w-4 px-1 rounded-full text-[10px] font-medium leading-none"
                                    >
                                        {selectedStatuses.length}
                                    </Badge>
                                )}
                                <ChevronDown className="size-3 text-muted-foreground" />
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-56 p-2 text-xs space-y-2">
                            <div>
                                <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70 px-1 py-1 block">
                                    Estado del año
                                </span>
                                <div className="space-y-1 mt-1">
                                    {YEAR_STATUS_OPTIONS.map((opt) => {
                                        const isChecked = selectedStatuses.includes(opt.id)
                                        return (
                                            <div
                                                key={opt.id}
                                                role="button"
                                                tabIndex={0}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    e.stopPropagation()
                                                    toggleStatus(opt.id)
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" || e.key === " ") {
                                                        e.preventDefault()
                                                        toggleStatus(opt.id)
                                                    }
                                                }}
                                                className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-muted/60 cursor-pointer text-xs select-none transition-colors"
                                            >
                                                <Checkbox
                                                    checked={isChecked}
                                                    className="pointer-events-none size-3.5"
                                                    tabIndex={-1}
                                                />
                                                <span className="flex-1 text-foreground">{opt.label}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>

                            <div className="border-t border-border pt-2">
                                <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70 px-1 py-1 block">
                                    Estado de periodos
                                </span>
                                <div className="space-y-1 mt-1">
                                    {PERIOD_STATUS_OPTIONS.map((opt) => {
                                        const isChecked = selectedStatuses.includes(opt.id)
                                        return (
                                            <div
                                                key={opt.id}
                                                role="button"
                                                tabIndex={0}
                                                onClick={(e) => {
                                                    e.preventDefault()
                                                    e.stopPropagation()
                                                    toggleStatus(opt.id)
                                                }}
                                                onKeyDown={(e) => {
                                                    if (e.key === "Enter" || e.key === " ") {
                                                        e.preventDefault()
                                                        toggleStatus(opt.id)
                                                    }
                                                }}
                                                className="flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-muted/60 cursor-pointer text-xs select-none transition-colors"
                                            >
                                                <Checkbox
                                                    checked={isChecked}
                                                    className="pointer-events-none size-3.5"
                                                    tabIndex={-1}
                                                />
                                                <span className="flex-1 text-foreground">{opt.label}</span>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>

                            {selectedStatuses.length > 0 && (
                                <div className="border-t border-border pt-1">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => setSelectedStatuses([])}
                                        className="w-full h-7 text-xs text-muted-foreground hover:text-foreground cursor-pointer justify-center"
                                    >
                                        Limpiar filtros
                                    </Button>
                                </div>
                            )}
                        </PopoverContent>
                    </Popover>

                    {/* 3. Dropdown Organizar por con shadcn DropdownMenu */}
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="h-8 px-2.5 text-xs gap-1.5 font-normal cursor-pointer"
                            >
                                <ArrowUpDown className="size-3.5 text-muted-foreground shrink-0" />
                                <span className="text-muted-foreground">Organizar por:</span>
                                <span className="font-medium text-foreground">{SORT_LABELS[sortBy]}</span>
                                <ChevronDown className="size-3 text-muted-foreground ml-0.5 shrink-0 opacity-60" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start">
                            <DropdownMenuRadioGroup value={sortBy} onValueChange={(val) => setSortBy(val as SortOption)}>
                                <DropdownMenuRadioItem value="recent">
                                    Año más reciente
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="oldest">
                                    Año más antiguo
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="name_asc">
                                    Nombre (A - Z)
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="name_desc">
                                    Nombre (Z - A)
                                </DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="active_first">
                                    Activos primero
                                </DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>


                </div>

                {/* Derecha: Botón vista Grid / Lista + Botón Crear año académico */}
                <div className="flex items-center gap-2 shrink-0">
                    {/* 4. Toggle Vista Grid / Vista Lista */}
                    <div className="flex items-center rounded-lg bg-muted/20">
                        <Button
                            variant={viewMode === "list" ? "secondary" : "ghost"}
                            size="icon"
                            onClick={() => setViewMode("list")}
                            className="size-7 rounded-sm shadow-none cursor-pointer"
                            title="Vista de lista"
                        >
                            <List className="size-3.5" />
                        </Button>
                        <Button
                            variant={viewMode === "grid" ? "secondary" : "ghost"}
                            size="icon"
                            onClick={() => setViewMode("grid")}
                            className="size-7 rounded-sm shadow-none cursor-pointer"
                            title="Vista en cuadrícula"
                        >
                            <LayoutGrid className="size-3.5" />
                        </Button>
                    </div>

                    {/* Botón de crear año escolar */}
                    <Button
                        size="sm"
                        onClick={() => setCreateDialogOpen(true)}
                        className="h-8 gap-1.5 text-xs shrink-0 cursor-pointer"
                    >
                        <Plus className="size-3.5" />
                        <span>Nuevo año escolar</span>
                    </Button>
                </div>
            </div>

            {/* 5. Vista de Tabla o Vista de Cuadrícula */}
            {viewMode === "list" ? (
                <div className="rounded-lg border border-border bg-card overflow-hidden shadow-xs">
                    <Table>
                        <TableHeader className="bg-muted/40">
                            <TableRow className="border-b border-border hover:bg-transparent">
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Año lectivo
                                </TableHead>

                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Vigencia oficial
                                </TableHead>
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                    Estado
                                </TableHead>
                                <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 text-right py-1.5 pr-4">

                                </TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {isLoading ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="h-32 text-center text-xs text-muted-foreground">
                                        Cargando años escolares...
                                    </TableCell>
                                </TableRow>
                            ) : sortedYears.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={4} className="py-12 text-center">
                                        <div className="flex flex-col items-center justify-center space-y-2">
                                            <div className="size-9 rounded-lg border border-border bg-muted/20 flex items-center justify-center text-muted-foreground">
                                                <Search className="size-4 text-muted-foreground" />
                                            </div>
                                            <p className="text-xs font-medium text-foreground">No se encontraron resultados</p>
                                            <p className="text-xs text-muted-foreground max-w-xs">
                                                {search
                                                    ? `No hay ciclos lectivos que coincidan con "${search}".`
                                                    : "No hay ciclos lectivos que coincidan con los filtros aplicados."}
                                            </p>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => {
                                                    setSearch("")
                                                    setSelectedStatuses([])
                                                }}
                                                className="h-7 text-xs px-2.5 mt-1 cursor-pointer"
                                            >
                                                Limpiar filtros
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ) : (
                                sortedYears.map((year) => {
                                    const isRecent = year.id === recentlyCreatedId
                                    const hasPeriods = (year.temporality?.periods?.length || 0) > 0
                                    const allPeriodsClosed = hasPeriods && year.temporality?.periods?.every((p) => p.status === "closed")
                                    return (
                                        <TableRow
                                            key={year.id}
                                            onClick={() => onConfigureTemporality(year.id)}
                                            className="border-b border-border transition-colors cursor-pointer hover:bg-muted/40"
                                        >
                                            {/* 1. Año Lectivo */}
                                            <TableCell className="py-3 font-medium text-foreground">
                                                <div className="flex items-center gap-2">
                                                    <span className="text-sm font-semibold text-foreground hover:underline">
                                                        {year.name}
                                                    </span>
                                                    {isRecent && (
                                                        <Badge
                                                            variant="secondary"
                                                            className="text-[10px] font-normal text-muted-foreground"
                                                        >
                                                            Recién creado
                                                        </Badge>
                                                    )}
                                                </div>
                                            </TableCell>


                                            {/* 3. Vigencia Oficial */}
                                            <TableCell className="py-3 text-xs text-muted-foreground">
                                                {year.startDate && year.endDate ? (
                                                    <div className="space-y-0.5">
                                                        <span className="text-foreground block ">
                                                            {formatDate(year.startDate)} <br /> al {formatDate(year.endDate)}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-muted-foreground/40 font-mono">—</span>
                                                )}
                                            </TableCell>

                                            {/* 4. Estado */}
                                            <TableCell className="py-3">
                                                {year.isCurrentActive ? (
                                                    <Badge variant="default" className="text-[11px] font-normal bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                                                        Activo
                                                    </Badge>
                                                ) : year.status === "active" ? (
                                                    <Badge variant="default" className="text-[11px] font-normal">
                                                        En curso
                                                    </Badge>
                                                ) : year.status === "planning" ? (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[11px] font-medium border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400 gap-1.5 py-0.5"
                                                    >
                                                        <span className="size-1.5 rounded-full bg-amber-500" />
                                                        En planeación
                                                    </Badge>
                                                ) : year.status === "closed" ? (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-[11px] font-normal text-muted-foreground"
                                                    >
                                                        Cerrado
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-[11px] font-normal text-muted-foreground"
                                                    >
                                                        Archivado
                                                    </Badge>
                                                )}
                                            </TableCell>

                                            {/* 5. Acciones: Dropdown con icono de tres puntos */}
                                            <TableCell className="py-3 text-right pr-4">
                                                <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-8 cursor-pointer text-muted-foreground hover:text-foreground"
                                                            >
                                                                <MoreHorizontal className="size-4" />
                                                                <span className="sr-only">Acciones</span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70 block">
                                                                Opciones
                                                            </DropdownMenuLabel>
                                                            {year.status !== "closed" && year.status !== "archived" && (
                                                                <DropdownMenuItem
                                                                    onClick={() => {
                                                                        setEditingYear(year)
                                                                        setEditDialogOpen(true)
                                                                    }}
                                                                    className="gap-2 cursor-pointer"
                                                                >
                                                                    <Pencil className="size-3.5 text-muted-foreground" />
                                                                    <span>Editar año escolar</span>
                                                                </DropdownMenuItem>
                                                            )}
                                                            <DropdownMenuItem
                                                                onClick={() => onConfigureTemporality(year.id)}
                                                                className="gap-2 cursor-pointer"
                                                            >
                                                                <CalendarRange className="size-3.5 text-muted-foreground" />
                                                                <span>Configurar temporalidad y periodos</span>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => router.push(`/w/${nanoId}/calendar?view=academic&yearId=${year.id}`)}
                                                                className="gap-2 cursor-pointer"
                                                            >
                                                                <Calendar className="size-3.5 text-muted-foreground" />
                                                                <span>Ver calendario académico</span>
                                                            </DropdownMenuItem>

                                                            {/* Submenú Estado */}
                                                            {year.status !== "closed" && year.status !== "archived" && (
                                                                <DropdownMenuSub>
                                                                    <DropdownMenuSubTrigger>
                                                                        <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                                                                        <span>Estado</span>
                                                                    </DropdownMenuSubTrigger>
                                                                    <DropdownMenuSubContent>
                                                                        {/* 1. Si está en planeación: opción de iniciar / activar */}
                                                                        {!year.isCurrentActive && year.status === "planning" && (
                                                                            <DropdownMenuItem
                                                                                onClick={() => handleSetActive(year)}
                                                                                disabled={!hasPeriods}
                                                                                title={
                                                                                    !hasPeriods
                                                                                        ? "No se puede iniciar un año escolar sin periodos definidos"
                                                                                        : undefined
                                                                                }
                                                                                className="gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                            >
                                                                                <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                                                <span>Iniciar año escolar</span>
                                                                            </DropdownMenuItem>
                                                                        )}

                                                                        {/* 2. Si está en curso / activo: opción de cerrar o regresar a planeación */}
                                                                        {(year.isCurrentActive || year.status === "active") && (
                                                                            <>
                                                                                <DropdownMenuItem
                                                                                    onClick={() => handleCloseYear(year)}
                                                                                    disabled={!allPeriodsClosed}
                                                                                    title={
                                                                                        !allPeriodsClosed
                                                                                            ? "Todos los periodos escolares deben estar cerrados antes de cerrar el año"
                                                                                            : undefined
                                                                                    }
                                                                                    className="gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                >
                                                                                    <Lock className="size-3.5 text-muted-foreground" />
                                                                                    <span>Cerrar año escolar</span>
                                                                                </DropdownMenuItem>
                                                                                <DropdownMenuItem
                                                                                    onClick={() => handleRevertToPlanning(year)}
                                                                                    className="gap-2 cursor-pointer text-amber-600 dark:text-amber-400"
                                                                                    title="Revertir este ciclo escolar a estado de planeación"
                                                                                >
                                                                                    <RotateCcw className="size-3.5" />
                                                                                    <span>Regresar a planeación</span>
                                                                                </DropdownMenuItem>
                                                                            </>
                                                                        )}
                                                                    </DropdownMenuSubContent>
                                                                </DropdownMenuSub>
                                                            )}

                                                            {!year.isCurrentActive && (
                                                                <>
                                                                    <DropdownMenuSeparator />
                                                                    {year.status === "planning" && (
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleDelete(year)}
                                                                            className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                                                                        >
                                                                            <Trash2 className="size-3.5" />
                                                                            <span>Eliminar año</span>
                                                                        </DropdownMenuItem>
                                                                    )}

                                                                    {year.status !== "archived" ? (
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleArchiveYear(year)}
                                                                            className="gap-2 cursor-pointer text-muted-foreground hover:text-foreground"
                                                                        >
                                                                            <Archive className="size-3.5" />
                                                                            <span>Archivar año</span>
                                                                        </DropdownMenuItem>
                                                                    ) : (
                                                                        <DropdownMenuItem
                                                                            onClick={() => handleUnarchiveYear(year)}
                                                                            className="gap-2 cursor-pointer text-primary"
                                                                        >
                                                                            <ArchiveRestore className="size-3.5" />
                                                                            <span>Desarchivar año</span>
                                                                        </DropdownMenuItem>
                                                                    )}
                                                                </>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            ) : (
                /* Vista en cuadrícula (Grid) */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {isLoading ? (
                        <div className="col-span-full h-32 flex items-center justify-center text-xs text-muted-foreground rounded-lg border border-border">
                            Cargando años escolares...
                        </div>
                    ) : sortedYears.length === 0 ? (
                        <div className="col-span-full py-12 flex flex-col items-center justify-center text-center space-y-2 rounded-lg border border-border bg-card">
                            <div className="size-9 rounded-lg border border-border bg-muted/20 flex items-center justify-center text-muted-foreground">
                                <Search className="size-4 text-muted-foreground" />
                            </div>
                            <p className="text-xs font-medium text-foreground">No se encontraron resultados</p>
                            <p className="text-xs text-muted-foreground max-w-xs">
                                {search
                                    ? `No hay ciclos lectivos que coincidan con "${search}".`
                                    : "No hay ciclos lectivos que coincidan con los filtros aplicados."}
                            </p>
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                    setSearch("")
                                    setSelectedStatuses([])
                                }}
                                className="h-7 text-xs px-2.5 mt-1 cursor-pointer"
                            >
                                Limpiar filtros
                            </Button>
                        </div>
                    ) : (
                        sortedYears.map((year) => {
                            const isRecent = year.id === recentlyCreatedId
                            const hasPeriods = (year.temporality?.periods?.length || 0) > 0
                            const allPeriodsClosed = hasPeriods && year.temporality?.periods?.every((p) => p.status === "closed")
                            return (
                                <Card
                                    key={year.id}
                                    onClick={() => onConfigureTemporality(year.id)}
                                    className={cn(
                                        "rounded-lg transition-all cursor-pointer hover:border-foreground/30 hover:shadow-xs",
                                        year.isCurrentActive && "ring-foreground/40 dark:ring-foreground/45"
                                    )}
                                >
                                    <CardHeader className="space-y-3">
                                        {/* Cabecera card */}
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-2 min-w-0 flex-wrap">
                                                <h3 className="text-sm font-semibold text-foreground truncate hover:underline">
                                                    {year.name}
                                                </h3>
                                                {isRecent && (
                                                    <Badge
                                                        variant="secondary"
                                                        className="text-[10px] font-normal text-muted-foreground"
                                                    >
                                                        Recién creado
                                                    </Badge>
                                                )}
                                            </div>

                                        {/* Badge estado */}
                                        <div className="shrink-0">
                                            {year.isCurrentActive ? (
                                                <Badge variant="default" className="text-[11px] font-normal bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300">
                                                    Activo
                                                </Badge>
                                            ) : year.status === "active" ? (
                                                <Badge variant="default" className="text-[11px] font-normal">
                                                    En curso
                                                </Badge>
                                            ) : year.status === "planning" ? (
                                                <Badge
                                                    variant="outline"
                                                    className="text-[11px] font-medium border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-400 gap-1.5 py-0.5"
                                                >
                                                    <span className="size-1.5 rounded-full bg-amber-500" />
                                                    En planeación
                                                </Badge>
                                            ) : year.status === "closed" ? (
                                                <Badge variant="secondary" className="text-[11px] font-normal text-muted-foreground">
                                                    Cerrado
                                                </Badge>
                                            ) : (
                                                <Badge variant="secondary" className="text-[11px] font-normal text-muted-foreground">
                                                    Archivado
                                                </Badge>
                                            )}
                                        </div>
                                    </div>

                                    {/* Metadatos */}
                                    <div className="space-y-2 text-xs  border-border/60 py-3">

                                        <div className="flex items-center justify-between">
                                            <span className="text-muted-foreground">Vigencia oficial:</span>
                                            {year.startDate && year.endDate ? (
                                                <span className="text-foreground text-right max-w-[180px]">
                                                    {formatDate(year.startDate)} al<br />  {formatDate(year.endDate)}
                                                </span>
                                            ) : (
                                                <span className="text-muted-foreground/40 font-mono">—</span>
                                            )}
                                        </div>

                                    </div>
                                </CardHeader>

                                {/* Footer card */}
                                <CardFooter className="flex items-center justify-between ">
                                    {year.isCurrentActive ? (
                                        <div className="flex items-center gap-1.5 text-xs text-foreground font-medium">
                                            <CheckCircle2 className="size-3.5 text-primary" />
                                            <span>Vigente</span>
                                        </div>
                                    ) : year.status === "planning" ? (
                                        <span className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1.5 font-medium">
                                            <span className="size-1.5 rounded-full bg-amber-500" />
                                            <span>Planeación</span>
                                        </span>
                                    ) : (
                                        <span className="text-xs text-muted-foreground">
                                            {year.status === "closed" ? "Histórico (Cerrado)" : "Histórico"}
                                        </span>
                                    )}

                                    <div onClick={(e) => e.stopPropagation()}>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="size-8 cursor-pointer text-muted-foreground hover:text-foreground"
                                                >
                                                    <Settings className="size-4" />
                                                    <span className="sr-only">Acciones</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuLabel className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground/70 block">
                                                    Opciones
                                                </DropdownMenuLabel>
                                                {year.status !== "closed" && year.status !== "archived" && (
                                                    <DropdownMenuItem
                                                        onClick={() => {
                                                            setEditingYear(year)
                                                            setEditDialogOpen(true)
                                                        }}
                                                        className="gap-2 cursor-pointer"
                                                    >
                                                        <Pencil className="size-3.5 text-muted-foreground" />
                                                        <span>Editar año escolar</span>
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem
                                                    onClick={() => onConfigureTemporality(year.id)}
                                                    className="gap-2 cursor-pointer"
                                                >
                                                    <CalendarRange className="size-3.5 text-muted-foreground" />
                                                    <span>Configurar periodos</span>
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                    onClick={() => router.push(`/w/${nanoId}/calendar?view=academic&yearId=${year.id}`)}
                                                    className="gap-2 cursor-pointer"
                                                >
                                                    <Calendar className="size-3.5 text-muted-foreground" />
                                                    <span>Ver calendario académico</span>
                                                </DropdownMenuItem>

                                                {/* Submenú Estado */}
                                                {year.status !== "closed" && year.status !== "archived" && (
                                                    <DropdownMenuSub>
                                                        <DropdownMenuSubTrigger>
                                                            <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                                                            <span>Estado</span>
                                                        </DropdownMenuSubTrigger>
                                                        <DropdownMenuSubContent>
                                                            {/* 1. Si está en planeación: opción de iniciar / activar */}
                                                            {!year.isCurrentActive && year.status === "planning" && (
                                                                <DropdownMenuItem
                                                                    onClick={() => handleSetActive(year)}
                                                                    disabled={!hasPeriods}
                                                                    title={
                                                                        !hasPeriods
                                                                            ? "No se puede iniciar un año escolar sin periodos definidos"
                                                                            : undefined
                                                                    }
                                                                    className="gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                >
                                                                    <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                                    <span>Iniciar año escolar</span>
                                                                </DropdownMenuItem>
                                                            )}

                                                            {/* 2. Si está en curso / activo: opción de cerrar o regresar a planeación */}
                                                            {(year.isCurrentActive || year.status === "active") && (
                                                                <>
                                                                    <DropdownMenuItem
                                                                        onClick={() => handleCloseYear(year)}
                                                                        disabled={!allPeriodsClosed}
                                                                        title={
                                                                            !allPeriodsClosed
                                                                                ? "Todos los periodos escolares deben estar cerrados antes de cerrar el año"
                                                                                : undefined
                                                                        }
                                                                        className="gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                    >
                                                                        <Lock className="size-3.5 text-muted-foreground" />
                                                                        <span>Cerrar año escolar</span>
                                                                    </DropdownMenuItem>
                                                                    <DropdownMenuItem
                                                                        onClick={() => handleRevertToPlanning(year)}
                                                                        className="gap-2 cursor-pointer text-amber-600 dark:text-amber-400"
                                                                        title="Revertir este ciclo escolar a estado de planeación"
                                                                    >
                                                                        <RotateCcw className="size-3.5" />
                                                                        <span>Regresar a planeación</span>
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}
                                                        </DropdownMenuSubContent>
                                                    </DropdownMenuSub>
                                                )}

                                                {!year.isCurrentActive && (
                                                    <>
                                                        <DropdownMenuSeparator />
                                                        {year.status === "planning" && (
                                                            <DropdownMenuItem
                                                                onClick={() => handleDelete(year)}
                                                                className="gap-2 text-destructive focus:text-destructive cursor-pointer"
                                                            >
                                                                <Trash2 className="size-3.5" />
                                                                <span>Eliminar año</span>
                                                            </DropdownMenuItem>
                                                        )}

                                                        {year.status !== "archived" ? (
                                                            <DropdownMenuItem
                                                                onClick={() => handleArchiveYear(year)}
                                                                className="gap-2 cursor-pointer text-muted-foreground hover:text-foreground"
                                                            >
                                                                <Archive className="size-3.5" />
                                                                <span>Archivar año</span>
                                                            </DropdownMenuItem>
                                                        ) : (
                                                            <DropdownMenuItem
                                                                onClick={() => handleUnarchiveYear(year)}
                                                                className="gap-2 cursor-pointer text-primary"
                                                            >
                                                                <ArchiveRestore className="size-3.5" />
                                                                <span>Desarchivar año</span>
                                                            </DropdownMenuItem>
                                                        )}
                                                    </>
                                                )}
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </CardFooter>
                            </Card>
                        )
                    }))}
                </div>
            )}

            {/* Modal de Creación */}
            <CreateAcademicYearDialog
                open={createDialogOpen}
                onOpenChange={setCreateDialogOpen}
                onCreate={async (payload) => {
                    const created = await createYear(payload)
                    if (created?.id) {
                        setRecentlyCreatedId(created.id)
                        setSearch("")
                    }
                }}
            />

            {/* Modal de Edición (PUT /api/v1/academic-years/{publicId}) */}
            <EditAcademicYearDialog
                year={editingYear}
                open={editDialogOpen}
                onOpenChange={setEditDialogOpen}
                onUpdate={async (id, payload) => {
                    await updateYear(id, payload)
                }}
            />
        </div>
    )
}
