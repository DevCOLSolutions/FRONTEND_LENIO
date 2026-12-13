"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Badge } from "@workspace/ui/components/badge"
import { AcademicPeriodDto } from "@/types/gradebook"
import {
    Plus,
    Search,
    Lock,
    Settings,
    BookTemplate,
    Download,
    Layers,
    Edit3,
    Save,
    X,
    Sparkles,
    CloudOff,
    Award,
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
    onOpenClosePeriodDialog: () => void
    onOpenConsolidatedDialog: () => void
    onOpenSettingsDialog: () => void
    onOpenDescriptorsDialog?: () => void
    onOpenTemplateDialog: () => void
    onExportCsv?: () => void
    isEditMode?: boolean
    onStartEditMode?: () => void
    onCancelEditMode?: () => void
    onSaveGrades?: () => void
    isSavingGrades?: boolean
    pendingChangesCount?: number
    hasScheme?: boolean
    hasColumns?: boolean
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
    onOpenClosePeriodDialog,
    onOpenConsolidatedDialog,
    onOpenSettingsDialog,
    onOpenDescriptorsDialog,
    onOpenTemplateDialog,
    onExportCsv,
    isEditMode = false,
    onStartEditMode,
    onCancelEditMode,
    onSaveGrades,
    isSavingGrades = false,
    pendingChangesCount = 0,
    hasScheme = false,
    hasColumns = false,
}: GradebookToolbarProps) {
    const activePeriod = React.useMemo(() => findCurrentAcademicPeriod(periods), [periods])
    const effectiveSelectedId = selectedPeriodId || activePeriod?.id || periods[0]?.id || "all"
    const currentPeriod = periods.find((p) => p.id === effectiveSelectedId)
    const isCurrentClosed = Boolean(currentPeriod?.isClosed)
    const canEditGrades = hasScheme && hasColumns && !isCurrentClosed

    // Sincronizar selección inicial si el padre aún no definió selectedPeriodId
    React.useEffect(() => {
        if (!selectedPeriodId && effectiveSelectedId && effectiveSelectedId !== "all") {
            onSelectPeriod(effectiveSelectedId)
        }
    }, [selectedPeriodId, effectiveSelectedId, onSelectPeriod])

    return (
        <div className="flex flex-col gap-3 w-full">
            {/* Fila 1: Pestañas de Periodos y Acciones Principales */}
            <div className="flex flex-wrap items-center justify-between gap-3">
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


            </div>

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
                    {/* Botón de Cierre / Consolidado del periodo actual */}
                    {selectedPeriodId !== "all" && currentPeriod && (
                        <>
                            {isCurrentClosed ? (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={onOpenConsolidatedDialog}
                                    className="gap-1.5"
                                >
                                    <Lock className="size-3.5" />
                                    <span>Ver Consolidado</span>
                                </Button>
                            ) : (
                                !isEditMode && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={onOpenClosePeriodDialog}
                                        className=""
                                    >
                                        <Lock className="size-3.5" />
                                        <span>Cerrar Periodo</span>
                                    </Button>
                                )
                            )}
                        </>
                    )}
                    {isCurrentClosed && selectedPeriodId !== "all" && (
                        <div className="flex items-center gap-1.5 rounded-lg border border-border bg-warning-subtle px-3 py-1.5 text-xs font-medium text-warning">
                            <Lock className="size-3.5" />
                            <span>Periodo cerrado: solo lectura</span>
                        </div>
                    )}
                    {/* BOTÓN PRINCIPAL: INGRESAR VALORACIONES / GUARDAR / CANCELAR */}
                    {canEditGrades && (
                        <>
                            {!isEditMode ? (
                                <Button
                                    type="button"
                                    size="sm"
                                    onClick={onStartEditMode}
                                >
                                    <Edit3 className="size-3.5" />
                                    <span>Ingresar Valoraciones</span>
                                </Button>
                            ) : (
                                <div className=" flex items-center gap-2  rounded-lg ">
                                    {/* Indicador de cambios pendientes */}
                                    {pendingChangesCount > 0 ? (
                                        <div className="px-2 text-xs text-warning">
                                            <span className="flex items-center gap-1">
                                                <CloudOff className="size-3.5" />{pendingChangesCount} sin guardar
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
                                        size="sm"
                                        onClick={onCancelEditMode}
                                        disabled={isSavingGrades}
                                        className="gap-1.5"
                                    >
                                        <X className="size-3.5" />
                                        <span>Cancelar</span>
                                    </Button>

                                    {/* Botón Guardar Calificaciones */}
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={onSaveGrades}
                                        disabled={isSavingGrades || pendingChangesCount === 0}
                                        className="gap-1.5"
                                    >
                                        <Save className="size-3.5" />
                                        <span>{isSavingGrades ? "Guardando..." : "Guardar Calificaciones"}</span>
                                    </Button>
                                </div>
                            )}
                        </>
                    )}


                    {/* Botón Exportar */}


                    {/* Botón Descriptores / Logros del Periodo */}
                    {!isEditMode && selectedPeriodId !== "all" && onOpenDescriptorsDialog && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onOpenDescriptorsDialog}
                            className="cursor-pointer gap-1.5"
                            title="Configurar juicios valorativos y logros cualitativos del período"
                        >
                            <Award className="size-3.5 text-primary" />
                            <span className="hidden sm:inline">Descriptores del Período</span>
                        </Button>
                    )}

                    {!isEditMode && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onOpenSettingsDialog}
                            className=" cursor-pointer"
                            title="Configurar escala, decimales, desempeños y porcentajes"
                        >
                            <Settings className="size-3.5" />
                            <span className="hidden sm:inline">Configuración</span>
                        </Button>
                    )}
                    {/* Botón Configurar Calificador */}
                    {!isEditMode && onExportCsv && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={onExportCsv}
                            className=""
                            title="Exportar a CSV / Excel"
                        >
                            <Download className="size-4" />
                            <span className="hidden sm:inline">Exportar</span>
                        </Button>
                    )}

                </div>
                {/* Banner sutil si el periodo está cerrado */}

            </div>
        </div>
    )
}
