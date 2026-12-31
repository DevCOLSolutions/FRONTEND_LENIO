import React, { useState } from 'react'
import { Button } from '@workspace/ui/components/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import { Plus, Dices, Users, Sparkles } from 'lucide-react'
import ClassStudentsToolbarDownloads from './class-students-toolbar-downloads'
import ClassStudentsFilters, { AcademicPeriodOption, SortOption, StatusFilter } from './class-students-filters'
import { useModalStore } from '@/store/modal-store'
import { Estudiante } from '@/types/student'
import { RandomGroupsDialog } from '../tools/random-groups-dialog'
import { RouletteDialog } from '../tools/roulette-dialog'
import { lenioPalette } from '@/lib/palette'
import { useIsConsultingClass } from "@/store/class-store"

/** Difuminado de Lenio (verde, amarillo y azul de la paleta) para la esquina superior derecha del botón */
const GLOW_COLORS = ['sage', 'sand', 'sky']
    .map((id) => lenioPalette.find((c) => c.id === id)?.hex)
    .filter((hex): hex is string => Boolean(hex))

interface ClassStudentsToolbarProps {
    className: string
    claseId?: string
    search: string
    setSearch: (search: string) => void
    students?: Estudiante[]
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
    filteredStudents?: Estudiante[]
}

const ClassStudentsToolbar = ({
    className,
    claseId,
    search,
    setSearch,
    students = [],
    filteredStudents,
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
}: ClassStudentsToolbarProps) => {
    const open = useModalStore((state) => state.open)
    const isConsulting = useIsConsultingClass()
    const [showRandomGroups, setShowRandomGroups] = useState(false)
    const [showRoulette, setShowRoulette] = useState(false)

    const activePeriod = periods.find((p) => p.id === selectedPeriodId)
    const periodName = selectedPeriodId === "all" ? "Todos los periodos (Anual)" : activePeriod?.name
    const studentsToDownload = hasActiveFilters && filteredStudents ? filteredStudents : students

    const total = students.length
    const shown = hasActiveFilters && filteredStudents ? filteredStudents.length : total

    return (
        <>
            {/* Una sola barra: agregar, búsqueda, filtros y acciones */}
            <div className="mb-4 flex shrink-0 flex-wrap items-center gap-3">
                {!isConsulting && <Button
                    size="icon"
                    className="size-10"
                    aria-label="Agregar estudiante"
                    title="Agregar estudiante"
                    onClick={() => open("add-student-class", { claseId })}
                >
                    <Plus className="size-4" />
                </Button>}

                <ClassStudentsFilters
                    search={search}
                    setSearch={setSearch}
                    desempeno={desempeno}
                    setDesempeno={setDesempeno}
                    sortBy={sortBy}
                    setSortBy={setSortBy}
                    estado={estado}
                    setEstado={setEstado}
                    selectedPeriodId={selectedPeriodId}
                    setSelectedPeriodId={setSelectedPeriodId}
                    periods={periods}
                    hasActiveFilters={hasActiveFilters}
                    onResetFilters={onResetFilters}
                />

                <div className="ml-auto flex items-center gap-2">
                    <span className="hidden text-sm text-muted-foreground @3xl:inline">
                        {estado !== "enClase"
                            ? `${shown} ${estado === "retirados" ? (shown === 1 ? "retirado" : "retirados") : shown === 1 ? "trasladado" : "trasladados"}`
                            : `${hasActiveFilters ? `${shown} de ${total}` : total} ${total === 1 ? "estudiante" : "estudiantes"}`}
                    </span>
                    <ClassStudentsToolbarDownloads
                        className={className}
                        students={studentsToDownload}
                        allStudents={students}
                        hasActiveFilters={hasActiveFilters}
                        periodName={periodName}
                    />
                    {!isConsulting && <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" className="group relative h-10 overflow-hidden">
                                {/* Difuminado Lenio en la esquina superior derecha */}
                                <span aria-hidden className="pointer-events-none absolute -right-3 -top-4 size-20 opacity-90 blur-lg transition-all duration-300 group-hover:scale-110 group-hover:opacity-100">
                                    <span className="absolute right-0 top-0 size-12 rounded-full" style={{ backgroundColor: GLOW_COLORS[0] }} />
                                    <span className="absolute right-6 top-0 size-9 rounded-full" style={{ backgroundColor: GLOW_COLORS[1] }} />
                                    <span className="absolute right-0 top-6 size-9 rounded-full" style={{ backgroundColor: GLOW_COLORS[2] }} />
                                </span>
                                <Dices className="relative size-4" />
                                <span className="relative">Dinámicas</span>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-max min-w-(--radix-dropdown-menu-trigger-width)">
                            <DropdownMenuItem onClick={() => setShowRandomGroups(true)}>
                                <Users className="size-4" />
                                <div>
                                    <p className="text-sm font-medium">Grupos aleatorios</p>
                                    <p className="text-xs text-muted-foreground">Arma equipos balanceados</p>
                                </div>
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => setShowRoulette(true)}>
                                <Sparkles className="size-4" />
                                <div>
                                    <p className="text-sm font-medium">Ruleta de participación</p>
                                    <p className="text-xs text-muted-foreground">Sorteo individual</p>
                                </div>
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>}
                </div>
            </div>

            {/* Modales de Dinámicas de Aula */}
            <RandomGroupsDialog
                open={showRandomGroups}
                onOpenChange={setShowRandomGroups}
                claseId={claseId}
                students={students}
                className={className}
            />

            <RouletteDialog
                open={showRoulette}
                onOpenChange={setShowRoulette}
                claseId={claseId}
                students={students}
                className={className}
            />
        </>
    )
}

export default ClassStudentsToolbar