"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { AcademicPeriodDto } from "@/types/gradebook"
import {
    Search,
    Lock,
    Unlock,
    BookTemplate,
    Download,
    Edit3,
    Save,
    X,
    CloudOff,
    Award,
    Ellipsis,
    Trash2,
    FileChartColumn,
    History,
} from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { findCurrentAcademicPeriod } from "@/lib/academic-periods"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"

interface GradebookToolbarProps {
    periods: AcademicPeriodDto[]
    selectedPeriodId: string // "all" o id de periodo
    /** Periodo vigente según la fecha de hoy */
    currentPeriodId?: string | null
    onSelectPeriod: (periodId: string) => void
    searchTerm: string
    onSearchChange: (val: string) => void
    onAddActivity: () => void
    onAddComponent: () => void
    onOpenConsolidatedDialog: () => void
    onClosePeriod: () => void
    /** Sin ella, la persona no puede reabrir el periodo ni pedirlo */
    onReopenPeriod?: () => void
    reopenLabel?: string
    /** En qué va la solicitud de reabrir el periodo cerrado */
    closedNote?: string | null
    onOpenDescriptorsDialog?: () => void
    onExportCsv?: () => void
    isEditMode?: boolean
    onStartEditMode?: () => void
    onCancelEditMode?: () => void
    onSaveGrades?: () => void
    isSavingGrades?: boolean
    pendingChangesCount?: number
    hasScheme?: boolean
    hasColumns?: boolean
    /** Por qué todavía no se puede calificar; con texto, el botón queda apagado y lo explica */
    editBlockedReason?: string
    /** Guarda la estructura de este periodo como plantilla del espacio. */
    onSaveAsTemplate?: () => void
    /** De dónde viene la estructura; va junto a los periodos para que la tabla no salte al cambiar de uno a otro */
    originLine?: string | null
    /** Elimina la estructura del periodo que se está viendo */
    onDeleteStructure?: () => void
    /** Quién cambió cada nota (solo en un colegio) */
    onOpenHistory?: () => void
    /** Consulta la clase de otro docente: no puede cambiar nada */
    isReadOnly?: boolean
    /** Aunque la clase sea de otro docente, puede corregir sus notas (con motivo) */
    isCorrecting?: boolean
}

export function GradebookToolbar({
    periods = [],
    selectedPeriodId,
    currentPeriodId,
    onSelectPeriod,
    searchTerm,
    onSearchChange,
    onAddActivity,
    onAddComponent,
    onOpenConsolidatedDialog,
    onClosePeriod,
    onReopenPeriod,
    reopenLabel = "Reabrir periodo",
    closedNote,
    onOpenDescriptorsDialog,
    onExportCsv,
    isEditMode = false,
    onStartEditMode,
    onCancelEditMode,
    onSaveGrades,
    isSavingGrades = false,
    pendingChangesCount = 0,
    hasScheme = false,
    hasColumns = false,
    editBlockedReason,
    onSaveAsTemplate,
    originLine,
    onDeleteStructure,
    onOpenHistory,
    isReadOnly = false,
    isCorrecting = false,
}: GradebookToolbarProps) {
    const editLabel = isCorrecting ? "Corregir notas" : "Ingresar Valoraciones"
    const activePeriod = React.useMemo(() => findCurrentAcademicPeriod(periods), [periods])
    const effectiveSelectedId = selectedPeriodId || activePeriod?.id || periods[0]?.id || "all"
    const currentPeriod = periods.find((p) => p.id === effectiveSelectedId)
    const isCurrentClosed = Boolean(currentPeriod?.isClosed)
    const canEditGrades = hasScheme && hasColumns && !isCurrentClosed && (!isReadOnly || isCorrecting)

    // Sincronizar selección inicial si el padre aún no definió selectedPeriodId
    React.useEffect(() => {
        if (!selectedPeriodId && effectiveSelectedId && effectiveSelectedId !== "all") {
            onSelectPeriod(effectiveSelectedId)
        }
    }, [selectedPeriodId, effectiveSelectedId, onSelectPeriod])

    return (
        <div className="flex flex-col gap-3 w-full">
            {/* Fila 1: Pestañas de Periodos y Acciones Principales */}
            <div className="flex flex-wrap items-center gap-3">
                <Tabs
                    value={effectiveSelectedId}
                    onValueChange={(val) => onSelectPeriod(val)}
                    className="w-auto max-w-full"
                >
                    <TabsList className="">
                        {periods.map((period, idx) => {
                            const periodId = period.id || `period-${idx}`
                            return (
                                <TabsTrigger
                                    key={periodId}
                                    value={periodId}
                                    className="cursor-pointer gap-1.5"
                                >
                                    <span>{period.name}</span>
                                    {period.isClosed && <Lock className="size-3 text-warning shrink-0" />}
                                    <span className="text-xs opacity-65 font-normal">{period.weightPercentage}%</span>
                                    {period.id === currentPeriodId && <span aria-label="Periodo actual" title="Periodo actual" className="size-1.5 shrink-0 rounded-full bg-primary" />}
                                </TabsTrigger>
                            )
                        })}

                        <TabsTrigger value="all" className="cursor-pointer">
                            Sábana anual
                        </TabsTrigger>
                    </TabsList>
                </Tabs>

                {originLine && selectedPeriodId !== "all" && <p className="text-xs text-muted-foreground">{originLine}</p>}
            </div>

            {isCurrentClosed && selectedPeriodId !== "all" && closedNote && <p className="text-sm break-words text-muted-foreground">{closedNote}</p>}

            {/* Fila 2: Buscador en vivo de estudiantes y guía de modo edición */}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1  max-w-sm">
                    <InputGroup className="w-64 max-w-sm">
                        <InputGroupInput
                            placeholder="Buscar estudiante..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                        <InputGroupAddon align="inline-start">
                            <Search className="text-muted-foreground size-4" />
                        </InputGroupAddon>
                        {searchTerm && (
                            <InputGroupAddon align="inline-end">
                                <button
                                    type="button"
                                    onClick={() => onSearchChange("")}
                                    className="text-muted-foreground hover:text-foreground cursor-pointer p-0.5"
                                    title="Borrar búsqueda"
                                >
                                    <X className="size-3.5" />
                                </button>
                            </InputGroupAddon>
                        )}
                    </InputGroup>

                </div>
                { }


                {/* Acciones de la Barra (Derecha) */}
                <div className="flex items-center flex-wrap gap-2">
                    {isCurrentClosed && selectedPeriodId !== "all" && (
                        <div className="flex items-center h-10 gap-1.5 rounded-lg border border-border bg-warning-subtle px-4 text-sm font-medium text-warning">
                            <Lock className="size-4" />
                            <span>Periodo cerrado: solo lectura</span>
                        </div>
                    )}
                    {/* BOTÓN PRINCIPAL: INGRESAR VALORACIONES / GUARDAR / CANCELAR */}
                    {canEditGrades && (
                        <>
                            {!isEditMode && editBlockedReason ? (
                                <TooltipProvider>
                                    <Tooltip>
                                        {/* Un botón apagado no recibe el cursor: lo recibe el contenedor */}
                                        <TooltipTrigger asChild>
                                            <span tabIndex={0} className="cursor-not-allowed">
                                                <Button type="button" disabled className="h-10 px-4 text-sm">
                                                    <Edit3 className="size-4" />
                                                    <span>{editLabel}</span>
                                                </Button>
                                            </span>
                                        </TooltipTrigger>
                                        <TooltipContent>{editBlockedReason}</TooltipContent>
                                    </Tooltip>
                                </TooltipProvider>
                            ) : !isEditMode ? (
                                <Button type="button" onClick={onStartEditMode} className="h-10 px-4 text-sm">
                                    <Edit3 className="size-4" />
                                    <span>{editLabel}</span>
                                </Button>
                            ) : (
                                <div className=" flex items-center gap-2  rounded-lg ">
                                    {/* Indicador de cambios pendientes */}
                                    {pendingChangesCount > 0 ? (
                                        <div className="px-2 text-xs text-warning">
                                            <span className="flex items-center gap-1">
                                                <CloudOff className="size-4" />{pendingChangesCount} sin guardar
                                            </span>
                                        </div>
                                    ) : (
                                        <span className="px-2 text-xs text-muted-foreground">
                                            Modo edición
                                        </span>
                                    )}

                                    {/* Botón Cancelar */}
                                    <Button
                                        type="button"
                                        variant="destructive"
                                        onClick={onCancelEditMode}
                                        disabled={isSavingGrades}
                                        className="h-10 px-4 text-sm"
                                    >
                                        <X className="size-4" />
                                        <span>Cancelar</span>
                                    </Button>

                                    {/* Botón Guardar Calificaciones */}
                                    <Button
                                        type="button"
                                        onClick={onSaveGrades}
                                        disabled={isSavingGrades || pendingChangesCount === 0}
                                        className="h-10 px-4 text-sm"
                                    >
                                        <Save className="size-4" />
                                        <span>{isSavingGrades ? "Guardando..." : "Guardar Calificaciones"}</span>
                                    </Button>
                                </div>
                            )}
                        </>
                    )}


                    {!isEditMode && onExportCsv && (
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onExportCsv}
                            className="h-10 px-4 text-sm"
                            title="Exportar a CSV / Excel"
                        >
                            <Download className="size-4" />
                            <span className="hidden sm:inline">Exportar</span>
                        </Button>
                    )}

                    {/* Lo que se usa de vez en cuando */}
                    {!isEditMode && selectedPeriodId !== "all" && currentPeriod && (!isReadOnly || onOpenHistory) && (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button type="button" variant="outline" size="icon" className="size-10" aria-label="Más opciones del periodo">
                                    <Ellipsis className="size-4" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-max">
                                {isCurrentClosed ? (
                                    <>
                                        <DropdownMenuItem onSelect={onOpenConsolidatedDialog}>
                                            <FileChartColumn className="size-4" />
                                            Ver consolidado
                                        </DropdownMenuItem>
                                        {onReopenPeriod && (
                                            <DropdownMenuItem onSelect={onReopenPeriod}>
                                                <Unlock className="size-4" />
                                                {reopenLabel}
                                            </DropdownMenuItem>
                                        )}
                                    </>
                                ) : !isReadOnly && (
                                    <DropdownMenuItem onSelect={onClosePeriod}>
                                        <Lock className="size-4" />
                                        Cerrar periodo
                                    </DropdownMenuItem>
                                )}
                                {onOpenHistory && (
                                    <DropdownMenuItem onSelect={onOpenHistory}>
                                        <History className="size-4" />
                                        Historial de notas
                                    </DropdownMenuItem>
                                )}
                                {!isReadOnly && hasScheme && hasColumns && onSaveAsTemplate && (
                                    <DropdownMenuItem onSelect={onSaveAsTemplate}>
                                        <BookTemplate className="size-4" />
                                        Guardar como plantilla
                                    </DropdownMenuItem>
                                )}
                                {/* Provisional: pasará a la configuración de cada periodo */}
                                {!isReadOnly && onOpenDescriptorsDialog && (
                                    <DropdownMenuItem onSelect={onOpenDescriptorsDialog}>
                                        <Award className="size-4" />
                                        Descriptores de desempeño
                                    </DropdownMenuItem>
                                )}
                                {!isReadOnly && !isCurrentClosed && hasScheme && hasColumns && onDeleteStructure && (
                                    <>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem variant="destructive" onSelect={onDeleteStructure}>
                                            <Trash2 className="size-4" />
                                            Eliminar estructura
                                        </DropdownMenuItem>
                                    </>
                                )}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    )}

                </div>
                {/* Banner sutil si el periodo está cerrado */}

            </div>
        </div>
    )
}
