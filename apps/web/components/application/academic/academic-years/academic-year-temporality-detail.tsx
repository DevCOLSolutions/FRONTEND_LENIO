"use client"

import React, { useState, useEffect, useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import {
    ArrowLeft,
    CalendarRange,
    Calendar,
    Clock,
    Lock,
    Unlock,
    Percent,
    Plus,
    Trash2,
    CheckCircle2,
    AlertCircle,
    RotateCcw,
    Info,
    CalendarCheck,
    SlidersHorizontal,
    FileText,
    Ghost,
    ChevronDown,
    ChevronRight,
    Pencil,
    Sparkles,
    SquareArrowOutUpRight,
    MoreHorizontal,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Switch } from "@workspace/ui/components/switch"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import {
    Collapsible,
    CollapsibleTrigger,
    CollapsibleContent,
} from "@workspace/ui/components/collapsible"
import { cn } from "@workspace/ui/lib/utils"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    Table,
    TableBody,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
    DropdownMenuSub,
    DropdownMenuSubTrigger,
    DropdownMenuSubContent,
} from "@workspace/ui/components/dropdown-menu"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { DatePicker } from "@/components/ui/date-picker"
import { ConfigureWorkspaceCalendarTemplateDialog } from "./configure-workspace-calendar-template-dialog"
import { CreatePeriodsStructureDialog } from "./create-periods-structure-dialog"
import { ClassCalendarSettings } from "./class-calendar-settings"
import { EditAcademicPeriodDialog } from "./edit-academic-period-dialog"
import { EditAcademicYearDialog } from "./edit-academic-year-dialog"
import { AcademicPeriodDetailSheet } from "./academic-period-detail-sheet"
import { sileo } from "sileo"
import type {
    CalendarType,
    PeriodPreset,
    PeriodStatus,
    SchoolYearTemporalityConfig,
    AcademicPeriodItem,
    AcademicYear,
} from "@/types/academic-year"
import {
    useAcademicYears,
    useWorkspaceCalendarTemplate,
    useAcademicYearPeriods,
    calculateEstimatedWeeks,
    generateDefaultPeriods,
} from "@/hooks/academic/use-academic-years"

function formatDisplayDate(dateStr: string | undefined): string {
    if (!dateStr) return "—"
    try {
        const [year, month, day] = dateStr.split("-")
        if (!year || !month || !day) return dateStr
        const monthNames = [
            "ene", "feb", "mar", "abr", "may", "jun",
            "jul", "ago", "sep", "oct", "nov", "dic"
        ]
        const mIdx = parseInt(month, 10) - 1
        const monthName = monthNames[mIdx] || month
        return `${parseInt(day, 10)} ${monthName}`
    } catch {
        return dateStr
    }
}

function formatDisplayDateWithYear(dateStr: string | undefined): string {
    if (!dateStr) return "—"
    try {
        const [year, month, day] = dateStr.split("-")
        if (!year || !month || !day) return dateStr
        const monthNames = [
            "enero", "febrero", "marzo", "abril", "mayo", "junio",
            "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
        ]
        const mIdx = parseInt(month, 10) - 1
        const monthName = monthNames[mIdx] || month
        return `${parseInt(day, 10)} de ${monthName}, ${year}`
    } catch {
        return dateStr
    }
}

interface AcademicYearTemporalityDetailProps {
    yearId: string
    onBack: () => void
    isEditYearOpen?: boolean
    onEditYearOpenChange?: (open: boolean) => void
}

export function AcademicYearTemporalityDetail({
    yearId,
    onBack,
    isEditYearOpen: externalIsEditYearOpen,
    onEditYearOpenChange: externalOnEditYearOpenChange,
}: AcademicYearTemporalityDetailProps) {
    const { nanoId } = useParams<{ nanoId: string }>()
    const router = useRouter()

    const { getYearById, updateTemporality, setActiveYear, updateYear, isLoading: isYearLoading } = useAcademicYears()
    const targetYear = getYearById(yearId)

    const {
        periods: backendPeriods,
        isLoading: isPeriodsLoading,
        isSaving: isPeriodsSaving,
        savePeriods,
        applyTemplate,
        isApplyingTemplate,
    } = useAcademicYearPeriods(yearId)

    const [config, setConfig] = useState<SchoolYearTemporalityConfig | null>(null)
    const [activePreset, setActivePreset] = useState<PeriodPreset>("4_bimonthly")
    const [isSaving, setIsSaving] = useState(false)
    const [isConfigTemplateOpen, setIsConfigTemplateOpen] = useState(false)
    const [isAlternativePresetsOpen, setIsAlternativePresetsOpen] = useState(false)
    const [expandedPeriodIds, setExpandedPeriodIds] = useState<Record<string, boolean>>({})
    const [editingPeriod, setEditingPeriod] = useState<AcademicPeriodItem | null>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
    const [internalEditYearOpen, setInternalEditYearOpen] = useState(false)
    const isEditYearOpen = externalIsEditYearOpen !== undefined ? externalIsEditYearOpen : internalEditYearOpen
    const setIsEditYearOpen = externalOnEditYearOpenChange || setInternalEditYearOpen
    const [selectedDetailPeriod, setSelectedDetailPeriod] = useState<AcademicPeriodItem | null>(null)
    const [isDetailSheetOpen, setIsDetailSheetOpen] = useState(false)

    const handleOpenPeriodDetail = (period: AcademicPeriodItem) => {
        setSelectedDetailPeriod(period)
        setIsDetailSheetOpen(true)
    }

    const [isActivatingYear, setIsActivatingYear] = useState(false)
    const [isCloseYearDialogOpen, setIsCloseYearDialogOpen] = useState(false)
    const [isClosingYear, setIsClosingYear] = useState(false)
    const [isCreateStructureOpen, setIsCreateStructureOpen] = useState(false)
    const [structurePreset, setStructurePreset] = useState<PeriodPreset | "template">("4_bimonthly")
    const autoSaveTimerRef = React.useRef<NodeJS.Timeout | null>(null)
    const { template: wsTemplate, refetch: refetchWsTemplate } = useWorkspaceCalendarTemplate()

    const handleOpenCreateWithPreset = (preset: PeriodPreset) => {
        setStructurePreset(preset)
        setIsCreateStructureOpen(true)
    }

    const handleOpenCreateWithTemplate = () => {
        if (!wsTemplate?.periods || wsTemplate.periods.length === 0) {
            sileo.info({
                title: "Plantilla institucional no configurada",
                description: "Configura primero la plantilla institucional para poder aplicarla a este año escolar.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            setIsConfigTemplateOpen(true)
            return
        }
        setStructurePreset("template")
        setIsCreateStructureOpen(true)
    }

    const handleSaveNewStructure = async (newPeriods: AcademicPeriodItem[]) => {
        await savePeriods(newPeriods)
        setConfig((prev) => (prev ? { ...prev, periods: newPeriods } : prev))
    }

    // Sincronizar la configuración cuando cargan los datos del año o del backend
    useEffect(() => {
        if (!targetYear) return

        if (backendPeriods && backendPeriods.length > 0) {
            setConfig({
                academicYear: targetYear.yearNumber,
                calendarType: targetYear.calendarType,
                status: (targetYear.status === "active" ? "in_progress" : targetYear.status) as "in_progress" | "planning" | "closed",
                startDate: targetYear.startDate,
                endDate: targetYear.endDate,
                weeksCount: targetYear.weeksCount || calculateEstimatedWeeks(targetYear.startDate, targetYear.endDate),
                allowPostClosureEdits: false,
                autoCloseOnDeadline: true,
                notifyBeforeDeadline: true,
                periods: backendPeriods,
            })
            const pCount = backendPeriods.length
            if (pCount === 4) setActivePreset("4_bimonthly")
            else if (pCount === 3) setActivePreset("3_trimesters")
            else if (pCount === 2) setActivePreset("2_semesters")
            else setActivePreset("custom")

            // Abrir por defecto el periodo que esté activo (en curso) o el primero de la lista
            const activePeriod = backendPeriods.find((p) => p.status === "open") || backendPeriods[0]
            if (activePeriod) {
                setExpandedPeriodIds((prev) => {
                    if (Object.keys(prev).length === 0) {
                        return { [activePeriod.id]: true }
                    }
                    return prev
                })
            }
        } else {
            // El backend no tiene periodos aún: inicializar con periodos vacíos para disparar el empty state
            setConfig({
                academicYear: targetYear.yearNumber,
                calendarType: targetYear.calendarType,
                status: (targetYear.status === "active" ? "in_progress" : targetYear.status) as "in_progress" | "planning" | "closed",
                startDate: targetYear.startDate,
                endDate: targetYear.endDate,
                weeksCount: targetYear.weeksCount || calculateEstimatedWeeks(targetYear.startDate, targetYear.endDate),
                allowPostClosureEdits: false,
                autoCloseOnDeadline: true,
                notifyBeforeDeadline: true,
                periods: [],
            })
        }
    }, [targetYear, backendPeriods])

    // Auto-guardado con debounce para modificaciones manuales en la lista de periodos
    const triggerAutoSavePeriods = React.useCallback(
        (updatedPeriods: AcademicPeriodItem[]) => {
            if (autoSaveTimerRef.current) {
                clearTimeout(autoSaveTimerRef.current)
            }
            autoSaveTimerRef.current = setTimeout(async () => {
                const sum = updatedPeriods.reduce((acc, p) => acc + (Number(p.weightPercentage) || 0), 0)
                const allPositive = updatedPeriods.every((p) => Number(p.weightPercentage) > 0)
                if (allPositive && Math.abs(sum - 100) < 0.01 && updatedPeriods.length > 0) {
                    try {
                        setIsSaving(true)
                        await savePeriods(updatedPeriods)
                    } catch {
                        // Error capturado
                    } finally {
                        setIsSaving(false)
                    }
                }
            }, 800)
        },
        [savePeriods]
    )

    // Suma acumulada de ponderaciones
    const totalWeight = useMemo(() => {
        if (!config?.periods) return 0
        const sum = config.periods.reduce((acc, p) => acc + (Number(p.weightPercentage) || 0), 0)
        return Math.round(sum * 10) / 10
    }, [config?.periods])

    const isExact100 = Math.abs(totalWeight - 100) < 0.01

    const hasActivePeriod = useMemo(() => {
        return Boolean(config?.periods?.some((p) => p.status === "open"))
    }, [config?.periods])

    const activePeriod = useMemo(() => {
        return config?.periods?.find((p) => p.status === "open") || null
    }, [config?.periods])

    const firstUpcomingPeriod = useMemo(() => {
        return config?.periods?.find((p) => p.status === "upcoming") || null
    }, [config?.periods])

    const allPeriodsClosed = useMemo(() => {
        return Boolean(
            config?.periods &&
            config.periods.length > 0 &&
            config.periods.every((p) => p.status === "closed")
        )
    }, [config?.periods])

    const hasPeriods = useMemo(() => {
        return Boolean(config?.periods && config.periods.length > 0)
    }, [config?.periods])

    const isYearClosed = Boolean(targetYear?.status === "closed" || targetYear?.status === "archived")
    const isYearActive = Boolean(targetYear?.isCurrentActive || targetYear?.status === "active")

    if (isYearLoading || isPeriodsLoading || !targetYear || !config) {
        return (
            <div className="space-y-6 mt-5 animate-pulse">
                {/* Skeleton Sección 1: Vigencia */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
                    <div className="space-y-2.5">
                        <Skeleton className="h-5 w-56 rounded" />
                        <div className="flex flex-wrap items-center gap-4">
                            <Skeleton className="h-4 w-44 rounded" />
                            <Skeleton className="h-4 w-44 rounded" />
                            <Skeleton className="h-4 w-28 rounded" />
                        </div>
                    </div>
                    <Skeleton className="h-8 w-36 rounded-md shrink-0" />
                </div>

                {/* Skeleton Sección 2: Periodos escolares */}
                <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-border">
                        <div className="space-y-1.5">
                            <Skeleton className="h-4 w-52" />
                            <Skeleton className="h-3 w-72" />
                        </div>
                        <Skeleton className="h-8 w-32 rounded-md" />
                    </div>

                    <div className="rounded-lg border border-border bg-card overflow-hidden shadow-2xs">
                        <div className="p-3 bg-muted/40 border-b border-border flex items-center justify-between">
                            <Skeleton className="h-3.5 w-24" />
                            <Skeleton className="h-3.5 w-24" />
                            <Skeleton className="h-3.5 w-24" />
                        </div>
                        <div className="divide-y divide-border">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="p-4 flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3">
                                        <Skeleton className="size-6 rounded-full" />
                                        <Skeleton className="h-4 w-28" />
                                        <Skeleton className="h-5 w-16 rounded-md" />
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <Skeleton className="h-4 w-32" />
                                        <Skeleton className="h-4 w-28" />
                                        <Skeleton className="h-5 w-12 rounded-md" />
                                        <Skeleton className="h-7 w-20 rounded-md" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    if (!targetYear) {
        return (
            <div className="rounded-lg border border-border bg-card p-10 text-center space-y-3">
                <div className="size-10 rounded-lg border border-border bg-muted/30 text-muted-foreground flex items-center justify-center mx-auto">
                    <CalendarRange className="size-5 text-muted-foreground" />
                </div>
                <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-foreground">Año escolar no encontrado</h3>
                    <p className="text-xs text-muted-foreground">
                        El año escolar seleccionado no existe o fue eliminado recientemente.
                    </p>
                </div>
                <Button size="sm" variant="outline" onClick={onBack} className="text-xs cursor-pointer mt-2">
                    <ArrowLeft className="size-3.5 mr-1.5" />
                    Volver al listado
                </Button>
            </div>
        )
    }

    // Manejo de cambio de Calendario A / Calendario B (con persistencia automática)
    const handleCalendarTypeChange = async (calType: CalendarType) => {
        if (!targetYear || !config) return
        const yr = targetYear.yearNumber
        const start = calType === "A" ? `${yr}-01-26` : `${yr}-08-17`
        const end = calType === "A" ? `${yr}-11-27` : `${yr + 1}-06-18`
        const newPeriods = config.periods.length > 0
            ? generateDefaultPeriods(yr, calType, activePreset !== "custom" ? activePreset : "4_bimonthly")
            : []

        const updatedConfig: SchoolYearTemporalityConfig = {
            ...config,
            calendarType: calType,
            startDate: start,
            endDate: end,
            weeksCount: calculateEstimatedWeeks(start, end),
            periods: newPeriods,
        }

        setConfig(updatedConfig)

        try {
            setIsSaving(true)
            await updateTemporality(yearId, updatedConfig)
            if (newPeriods.length > 0) {
                await savePeriods(newPeriods)
            }
            sileo.success({
                title: "Calendario actualizado",
                description: `Régimen cambiado a Calendario ${calType} y guardado automáticamente.`,
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al actualizar calendario"
            sileo.error({ title: "Error", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    // Aplicar preset desde el empty state y guardar AUTOMÁTICAMENTE
    const handleSelectPresetFromEmpty = async (preset: PeriodPreset) => {
        if (!targetYear || !config) return
        setActivePreset(preset)

        let newPeriods: AcademicPeriodItem[] = []
        const yr = targetYear.yearNumber

        if (preset === "custom") {
            newPeriods = [
                {
                    id: `p1_${Date.now()}`,
                    name: "Primer Periodo",
                    periodNumber: 1,
                    weightPercentage: 100,
                    startDate: config.startDate,
                    endDate: config.endDate,
                    gradingDeadline: undefined,
                    status: "upcoming",
                },
            ]
        } else {
            newPeriods = generateDefaultPeriods(yr, config.calendarType, preset)
        }

        setConfig((prev) => (prev ? { ...prev, periods: newPeriods } : prev))
        if (newPeriods.length > 0) {
            const active = newPeriods.find((p) => p.status === "open") || newPeriods[0]
            if (active) setExpandedPeriodIds({ [active.id]: true })
        }

        try {
            setIsSaving(true)
            await savePeriods(newPeriods)
            const presetLabels: Record<PeriodPreset, string> = {
                "4_bimonthly": "4 Bimestres",
                "3_trimesters": "3 Trimestres",
                "2_semesters": "2 Semestres",
                custom: "Personalizado",
            }
            sileo.success({
                title: "Distribución guardada automáticamente",
                description: `Se estableció el esquema de ${presetLabels[preset]} para el año ${targetYear.name}.`,
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al guardar distribución"
            sileo.error({ title: "Error al guardar", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    // Aplicar preset en el editor y guardar AUTOMÁTICAMENTE
    const handlePresetChange = async (preset: PeriodPreset) => {
        if (!targetYear || !config || preset === "custom") return
        setActivePreset(preset)

        const yr = targetYear.yearNumber
        const newPeriods = generateDefaultPeriods(yr, config.calendarType, preset)
        setConfig((prev) => (prev ? { ...prev, periods: newPeriods } : prev))
        if (newPeriods.length > 0) {
            const active = newPeriods.find((p) => p.status === "open") || newPeriods[0]
            if (active) setExpandedPeriodIds({ [active.id]: true })
        }

        try {
            setIsSaving(true)
            await savePeriods(newPeriods)
            const presetLabels: Record<PeriodPreset, string> = {
                "4_bimonthly": "4 Bimestres",
                "3_trimesters": "3 Trimestres",
                "2_semesters": "2 Semestres",
                custom: "Personalizado",
            }
            sileo.success({
                title: "Distribución actualizada",
                description: `Se guardó el esquema de ${presetLabels[preset]}.`,
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al actualizar distribución"
            sileo.error({ title: "Error al actualizar", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    // Actualizar campos base de vigencia (con auto-guardado si son válidos)
    const handleFieldChange = async (field: keyof SchoolYearTemporalityConfig, value: unknown) => {
        if (!config) return
        const updated = { ...config, [field]: value }
        if (field === "startDate" || field === "endDate") {
            updated.weeksCount = calculateEstimatedWeeks(
                field === "startDate" ? (value as string) : config.startDate,
                field === "endDate" ? (value as string) : config.endDate
            )
        }
        setConfig(updated)

        if (updated.startDate && updated.endDate && new Date(updated.startDate) < new Date(updated.endDate)) {
            try {
                await updateTemporality(yearId, updated)
            } catch {
                // Silencioso
            }
        }
    }

    // Manejar cambios en periodos específicos
    const handlePeriodChange = (
        id: string,
        field: keyof AcademicPeriodItem,
        value: unknown
    ) => {
        setConfig((prev) => {
            if (!prev) return prev
            const updatedPeriods = prev.periods.map((p) =>
                p.id === id ? { ...p, [field]: value } : p
            )
            triggerAutoSavePeriods(updatedPeriods)
            return {
                ...prev,
                periods: updatedPeriods,
            }
        })
    }

    // Toggle expandir / contraer periodo
    const togglePeriod = (id: string) => {
        setExpandedPeriodIds((prev) => ({
            ...prev,
            [id]: !prev[id],
        }))
    }

    // Abrir diálogo de edición de periodo
    const handleOpenEditDialog = (period: AcademicPeriodItem) => {
        setEditingPeriod(period)
        setIsEditDialogOpen(true)
    }

    // Guardar cambios provenientes del modal de edición
    const handleSavePeriodFromModal = async (updatedPeriod: AcademicPeriodItem) => {
        if (!config) return
        const updatedPeriods = config.periods.map((p) =>
            p.id === updatedPeriod.id ? updatedPeriod : p
        )
        setConfig((prev) => (prev ? { ...prev, periods: updatedPeriods } : prev))

        try {
            setIsSaving(true)
            await savePeriods(updatedPeriods)
            sileo.success({
                title: "Periodo actualizado",
                description: `Los cambios en ${updatedPeriod.name} se guardaron exitosamente.`,
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al guardar cambios del periodo"
            sileo.error({ title: "Error", description: msg })
            throw err
        } finally {
            setIsSaving(false)
        }
    }

    // Cambiar estado rápido de periodo (Cerrar / Abrir)
    const handleQuickToggleStatus = async (id: string, newStatus: PeriodStatus) => {
        if (!config) return
        const target = config.periods.find((p) => p.id === id)
        if (!target) return

        // No se puede abrir un periodo escolar si el año escolar no está iniciado (en curso)
        if (newStatus === "open" && !isYearActive) {
            sileo.error({
                title: "Año escolar no iniciado",
                description: `No puedes abrir ${target.name} porque el año escolar ${targetYear?.name || ""} aún no ha sido iniciado. Debes iniciar el año escolar primero.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        // Solo puede haber UN periodo escolar activo (en curso) a la vez
        if (newStatus === "open") {
            const currentlyOpen = config.periods.find((p) => p.status === "open" && p.id !== id)
            if (currentlyOpen) {
                sileo.error({
                    title: "Operación no permitida",
                    description: `Solo puede haber un periodo escolar activo a la vez (${currentlyOpen.name} se encuentra en curso). Debes cerrarlo antes de iniciar otro.`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
                return
            }
        }

        const updatedPeriods = config.periods.map((p) =>
            p.id === id ? { ...p, status: newStatus } : p
        )
        setConfig((prev) => (prev ? { ...prev, periods: updatedPeriods } : prev))

        try {
            setIsSaving(true)
            await savePeriods(updatedPeriods)
            const statusLabels: Record<PeriodStatus, string> = {
                open: "abierto (en curso)",
                closed: "cerrado (finalizado)",
                upcoming: "en planeación",
            }
            sileo.success({
                title: `Periodo ${statusLabels[newStatus]}`,
                description: newStatus === "upcoming"
                    ? `Se regresó ${target.name} a estado de planeación.`
                    : `Se actualizó el estado de ${target.name}.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al actualizar estado del periodo"
            sileo.error({ title: "Error", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    // Confirmar y procesar cierre oficial del año escolar
    const handleConfirmCloseAcademicYear = async () => {
        if (!targetYear) return
        try {
            setIsClosingYear(true)
            await updateYear(targetYear.id, { status: "closed" })
            setIsCloseYearDialogOpen(false)
            sileo.success({
                title: "Año escolar cerrado",
                description: `El ciclo lectivo ${targetYear.name} ha sido cerrado oficialmente y archivado.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al cerrar el año escolar"
            sileo.error({ title: "Error al cerrar", description: msg })
        } finally {
            setIsClosingYear(false)
        }
    }

    // Establecer año escolar como activo directamente (sin sheets ni wizards)
    const handleSetActiveYearDirect = async () => {
        if (!targetYear || targetYear.isCurrentActive) return
        if (!hasPeriods) {
            sileo.error({
                title: "Sin periodos escolares",
                description: "No se puede iniciar el año escolar sin tener al menos un periodo académico definido.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }
        try {
            setIsActivatingYear(true)
            await setActiveYear(targetYear.id)
            sileo.success({
                title: "Año escolar activo",
                description: `Se estableció el año lectivo ${targetYear.name} como el ciclo activo oficial.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al activar el año escolar"
            sileo.error({ title: "Error al activar", description: msg })
        } finally {
            setIsActivatingYear(false)
        }
    }

    // Revertir año escolar activo a planeación
    const handleRevertYearToPlanning = async () => {
        if (!targetYear) return
        try {
            await updateYear(targetYear.id, { status: "planning" })
            sileo.success({
                title: `Año ${targetYear.name} regresado a planeación`,
                description: "El ciclo escolar ha vuelto a estado de planeación y ya no está activo.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al revertir el ciclo escolar a planeación"
            sileo.error({ title: "Error al cambiar estado", description: msg })
        }
    }

    // Agregar nuevo periodo (con auto-guardado y redistribución para asegurar ponderaciones > 0)
    const handleAddPeriod = async () => {
        if (!config || !targetYear) return
        const nextCount = config.periods.length + 1
        const yr = targetYear.yearNumber

        const baseWeight = Math.floor((100 / nextCount) * 10) / 10
        const remainder = Math.round((100 - baseWeight * nextCount) * 10) / 10

        const updatedExisting = config.periods.map((p) => ({
            ...p,
            weightPercentage: baseWeight,
        }))

        const newPeriod: AcademicPeriodItem = {
            id: `period_${Date.now()}`,
            name: `Periodo ${nextCount}`,
            periodNumber: nextCount,
            weightPercentage: Math.round((baseWeight + remainder) * 10) / 10,
            startDate: `${yr}-09-01`,
            endDate: `${yr}-11-20`,
            gradingDeadline: undefined,
            status: "upcoming",
        }

        const newPeriods = [...updatedExisting, newPeriod]
        setConfig((prev) => (prev ? { ...prev, periods: newPeriods } : prev))
        setActivePreset("custom")
        setExpandedPeriodIds((prev) => ({ ...prev, [newPeriod.id]: true }))

        try {
            setIsSaving(true)
            await savePeriods(newPeriods)
            sileo.success({
                title: "Periodo agregado",
                description: "Se agregó el periodo y se redistribuyeron las ponderaciones equitativamente al 100%.",
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al guardar nuevo periodo"
            sileo.error({ title: "Error", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    // Eliminar periodo (con auto-guardado y redistribución para mantener ponderaciones al 100%)
    const handleRemovePeriod = async (id: string) => {
        if (!config) return
        if (config.periods.length <= 1) {
            sileo.error({
                title: "El año escolar debe tener al menos un periodo escolar.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        const filtered = config.periods.filter((p) => p.id !== id)
        const n = filtered.length
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        const newPeriods = filtered.map((p, idx) => ({
            ...p,
            periodNumber: idx + 1,
            weightPercentage: idx === n - 1 ? Math.round((baseWeight + remainder) * 10) / 10 : baseWeight,
        }))

        setConfig((prev) => (prev ? { ...prev, periods: newPeriods } : prev))
        setActivePreset("custom")
        setExpandedPeriodIds((prev) => {
            const next = { ...prev }
            delete next[id]
            return next
        })

        try {
            setIsSaving(true)
            await savePeriods(newPeriods)
            sileo.success({ title: "Periodo eliminado y ponderaciones redistribuidas" })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al eliminar periodo"
            sileo.error({ title: "Error", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    // Redistribuir automáticamente ponderaciones de forma equitativa
    const handleRedistributeWeights = async () => {
        if (!config || config.periods.length === 0) return
        const n = config.periods.length
        const baseWeight = Math.floor((100 / n) * 10) / 10
        const remainder = Math.round((100 - baseWeight * n) * 10) / 10

        const newPeriods = config.periods.map((p, idx) => {
            const weight = idx === n - 1
                ? Math.round((baseWeight + remainder) * 10) / 10
                : baseWeight
            return {
                ...p,
                weightPercentage: weight,
            }
        })

        setConfig((prev) => (prev ? { ...prev, periods: newPeriods } : prev))
        setActivePreset("custom")

        try {
            setIsSaving(true)
            await savePeriods(newPeriods)
            sileo.success({
                title: "Ponderaciones redistribuidas",
                description: "Se han distribuido automáticamente los porcentajes equitativamente al 100%.",
            })
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "Error al redistribuir ponderaciones"
            sileo.error({ title: "Error", description: msg })
        } finally {
            setIsSaving(false)
        }
    }

    const showEmptyState = !isPeriodsLoading && config.periods.length === 0

    return (
        <div className="space-y-6 mt-5">


            {/* SECCIÓN 1: Tarjeta de Vigencia */}
            <div className="rounded-lg border border-border bg-card p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                    <h3 className="text-sm font-semibold text-foreground">
                        Vigencia
                    </h3>

                    <div className="flex flex-wrap items-center gap-y-2 gap-x-3 text-xs">
                        <div className="flex items-center gap-1.5 text-foreground font-medium">
                            <Calendar className="size-3.5 text-muted-foreground" />
                            <span className="text-muted-foreground font-normal">Inicio oficial:</span>
                            <span>{config.startDate ? formatDisplayDateWithYear(config.startDate) : "—"}</span>
                        </div>

                        <span className="text-muted-foreground/30 hidden sm:inline">•</span>

                        <div className="flex items-center gap-1.5 text-foreground font-medium">
                            <CalendarCheck className="size-3.5 text-muted-foreground" />
                            <span className="text-muted-foreground font-normal">Cierre oficial:</span>
                            <span>{config.endDate ? formatDisplayDateWithYear(config.endDate) : "—"}</span>
                        </div>

                        {calculateEstimatedWeeks(config.startDate, config.endDate) > 0 && (
                            <>
                                <span className="text-muted-foreground/30 hidden sm:inline">•</span>
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                    <Clock className="size-3.5 text-muted-foreground/70" />
                                    <span>{calculateEstimatedWeeks(config.startDate, config.endDate)} semanas lectivas</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0 self-start sm:self-center">
                    {targetYear.status === "closed" ? (
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground bg-muted/40 border border-border px-2.5 py-1.5 rounded-lg">
                            <Lock className="size-3.5 text-muted-foreground" />
                            <span>Año escolar cerrado</span>
                        </div>
                    ) : (
                        <>
                            {targetYear.isCurrentActive ? (
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1.5 rounded-lg font-medium">
                                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                        <span>Año escolar activo</span>
                                    </div>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={handleRevertYearToPlanning}
                                        className="h-8 text-xs gap-1.5 cursor-pointer text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 hover:border-amber-500/40"
                                        title="Revertir este ciclo escolar a estado de planeación"
                                    >
                                        <RotateCcw className="size-3.5" />
                                        <span>Regresar a planeación</span>
                                    </Button>
                                </div>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleSetActiveYearDirect}
                                    disabled={isActivatingYear || !hasPeriods}
                                    className="h-8 text-xs gap-1.5 cursor-pointer hover:border-primary hover:text-primary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    title={
                                        !hasPeriods
                                            ? "No se puede iniciar el año escolar sin periodos definidos"
                                            : "Establecer como año escolar activo oficial"
                                    }
                                >
                                    <SquareArrowOutUpRight className="size-3.5 text-muted-foreground" />
                                    <span>Establecer como año activo</span>
                                </Button>
                            )}


                        </>
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/w/${nanoId}/calendar?view=academic&yearId=${yearId}`)}
                        className="h-8 text-xs gap-1.5 cursor-pointer hover:border-primary hover:text-primary transition-colors"
                        title="Ver calendario anual con periodos, recesos y eventos"
                    >
                        <Calendar className="size-3.5 text-muted-foreground" />
                        <span>Calendario académico</span>
                    </Button>
                </div>
            </div>

            {/* SECCIÓN 2: Periodos Escolares */}
            {showEmptyState ? (
                /* EMPTY STATE CON TARJETAS DE PRESETS DIRECTAS */
                <div className="rounded-lg border border-dashed border-border bg-card p-6 sm:p-8 space-y-6 text-center">
                    <div className="max-w-md mx-auto space-y-2">
                        <div className="inline-flex items-center justify-center size-10 rounded-full bg-muted text-muted-foreground mb-1">
                            <CalendarRange className="size-5" />
                        </div>
                        <h3 className="text-base font-semibold text-foreground">
                            Estructura de periodos escolares no definida
                        </h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                            Este año escolar aún no tiene periodos registrados. Selecciona si deseas aplicar la plantilla oficial del colegio o definir un esquema personalizado.
                        </p>
                    </div>

                    {/* Tarjeta destacada: Plantilla Institucional (Opción A) */}
                    <div className="max-w-2xl mx-auto rounded-lg border border-primary/30 bg-primary/5 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <Sparkles className="size-4 text-primary" />
                                <h4 className="text-sm font-semibold text-foreground">
                                    Plantilla institucional del colegio (Recomendado)
                                </h4>
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">
                                Aplica la plantilla oficial configurada para la institución y calcula automáticamente los periodos adaptados a las fechas de este año.
                            </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => setIsConfigTemplateOpen(true)}
                                className="text-xs gap-1.5 cursor-pointer border-border"
                            >
                                <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                                Modificar plantilla institucional
                            </Button>
                            <Button
                                type="button"
                                size="sm"
                                onClick={handleOpenCreateWithTemplate}
                                disabled={isApplyingTemplate}
                                className="text-xs gap-1.5 shrink-0 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 font-medium"
                            >
                                <Sparkles className="size-3.5" />
                                Configurar con plantilla oficial
                            </Button>
                        </div>
                    </div>

                    {/* Distribuciones alternativas / personalizadas (Opción B) */}
                    <div className="pt-2">
                        <div className="text-xs text-muted-foreground font-medium mb-3">
                            O selecciona un esquema alternativo para este ciclo:
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-left">
                            {/* 4 Bimestres */}
                            <div className="border border-border rounded-lg p-4 bg-background hover:border-primary/50 transition-colors flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                            4 periodos
                                        </span>
                                        <span className="text-xs text-muted-foreground font-mono">25% c/u</span>
                                    </div>
                                    <h4 className="text-sm font-semibold text-foreground">4 Bimestres</h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Divide el año escolar en 4 bimestres con ponderación idéntica del 25% cada uno.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    onClick={() => handleOpenCreateWithPreset("4_bimonthly")}
                                    className="w-full text-xs h-8 cursor-pointer"
                                >
                                    Definir 4 Bimestres
                                </Button>
                            </div>

                            {/* 3 Trimestres */}
                            <div className="border border-border rounded-lg p-4 bg-background hover:border-primary/50 transition-colors flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                            3 periodos
                                        </span>
                                        <span className="text-xs text-muted-foreground font-mono">33% / 34%</span>
                                    </div>
                                    <h4 className="text-sm font-semibold text-foreground">3 Trimestres</h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Distribución en 3 trimestres equilibrados (33%, 33% y 34%) para alcanzar el 100%.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleOpenCreateWithPreset("3_trimesters")}
                                    className="w-full text-xs h-8 cursor-pointer"
                                >
                                    Definir 3 Trimestres
                                </Button>
                            </div>

                            {/* 2 Semestres */}
                            <div className="border border-border rounded-lg p-4 bg-background hover:border-primary/50 transition-colors flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                            2 periodos
                                        </span>
                                        <span className="text-xs text-muted-foreground font-mono">50% c/u</span>
                                    </div>
                                    <h4 className="text-sm font-semibold text-foreground">2 Semestres</h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Esquema semestral dividido en 2 periodos equitativos del 50% de ponderación.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleOpenCreateWithPreset("2_semesters")}
                                    className="w-full text-xs h-8 cursor-pointer"
                                >
                                    Definir 2 Semestres
                                </Button>
                            </div>

                            {/* Personalizado */}
                            <div className="border border-border rounded-lg p-4 bg-background hover:border-primary/50 transition-colors flex flex-col justify-between space-y-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-mono font-medium px-2 py-0.5 rounded bg-muted text-muted-foreground">
                                            Libre
                                        </span>
                                        <span className="text-xs text-muted-foreground font-mono">100%</span>
                                    </div>
                                    <h4 className="text-sm font-semibold text-foreground">Personalizado</h4>
                                    <p className="text-xs text-muted-foreground leading-relaxed">
                                        Inicia con un periodo y agrega o define manualmente la cantidad y fechas deseadas.
                                    </p>
                                </div>
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => handleOpenCreateWithPreset("custom")}
                                    className="w-full text-xs h-8 gap-1.5 border border-dashed border-border hover:border-primary hover:text-primary cursor-pointer"
                                >
                                    <Plus className="size-3.5" />
                                    Configurar desde cero
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* TABLA LIMPIA Y MODERNA DE PERIODOS ESCOLARES */
                <div className="space-y-4">
                    {/* Barra de cabecera: Título y Selector de Esquema */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div>
                            <h3 className="text-md font-medium text-foreground">
                                Periodos escolares y ponderaciones
                            </h3>

                        </div>

                    </div>



                    {/* Tabla de Periodos */}
                    <div className="rounded-lg border border-border bg-card overflow-hidden shadow-2xs">
                        <Table>
                            <TableHeader className="bg-muted/40">
                                <TableRow className="border-b border-border hover:bg-transparent">
                                    <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3 w-12 text-center">

                                    </TableHead>
                                    <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                        Periodo escolar
                                    </TableHead>
                                    <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                        Estado
                                    </TableHead>
                                    <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                        Vigencia oficial
                                    </TableHead>
                                    <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 py-3">
                                        Ponderación
                                    </TableHead>
                                    <TableHead className="text-xs font-mono uppercase tracking-wider text-muted-foreground/70 text-right py-3 pr-4">
                                        Acciones
                                    </TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {config.periods.map((period, index) => {
                                    const isClosed = period.status === "closed"
                                    const isOpen = period.status === "open"
                                    return (
                                        <TableRow key={period.id} className="border-b border-border hover:bg-muted/30 transition-colors">
                                            <TableCell className="text-center font-mono text-xs text-muted-foreground py-3">
                                                {period.periodNumber || index + 1}
                                            </TableCell>
                                            <TableCell className="py-3 text-foreground">
                                                <button
                                                    type="button"
                                                    onClick={() => handleOpenPeriodDetail(period)}
                                                    className="text-sm text-foreground hover:underline text-left cursor-pointer inline-flex items-center gap-1.5"
                                                    title="Ver detalles del periodo"
                                                >
                                                    <span>{period.name || `Periodo ${period.periodNumber || index + 1}`}</span>
                                                </button>
                                            </TableCell>
                                            <TableCell className="py-3">
                                                {isOpen ? (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[11px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30 gap-1.5 py-0.5"
                                                    >
                                                        <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                        En curso
                                                    </Badge>
                                                ) : isClosed ? (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[11px] text-muted-foreground border-border py-0.5"
                                                    >
                                                        Cerrado
                                                    </Badge>
                                                ) : (
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[11px] text-muted-foreground/70 border-border/60 py-0.5"
                                                    >
                                                        Próximo
                                                    </Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="py-3 text-xs text-muted-foreground">
                                                {period.startDate && period.endDate ? (
                                                    <span className="text-foreground block ">
                                                        {formatDisplayDate(period.startDate)} — {formatDisplayDate(period.endDate)}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground/40 font-mono">—</span>
                                                )}
                                            </TableCell>
                                            <TableCell className="py-3">
                                                <span className="font-mono text-xs px-2 py-0.5 rounded bg-muted text-foreground border border-border/60">
                                                    {period.weightPercentage}%
                                                </span>
                                            </TableCell>
                                            <TableCell className="py-3 text-right pr-4">
                                                <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                className="size-7 cursor-pointer text-muted-foreground hover:text-foreground"
                                                            >
                                                                <MoreHorizontal className="size-4" />
                                                                <span className="sr-only">Acciones del periodo</span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem
                                                                onClick={() => handleOpenPeriodDetail(period)}
                                                                className="gap-2 cursor-pointer"
                                                            >
                                                                <Info className="size-3.5 text-muted-foreground" />
                                                                <span>Detalles</span>
                                                            </DropdownMenuItem>

                                                            {!isYearClosed && (
                                                                <DropdownMenuItem
                                                                    onClick={() => handleOpenEditDialog(period)}
                                                                    className="gap-2 cursor-pointer"
                                                                >
                                                                    <Pencil className="size-3.5 text-muted-foreground" />
                                                                    <span>Editar</span>
                                                                </DropdownMenuItem>
                                                            )}

                                                            {!isYearClosed && !isClosed && (
                                                                <DropdownMenuSub>
                                                                    <DropdownMenuSubTrigger>
                                                                        <SlidersHorizontal className="size-3.5 text-muted-foreground" />
                                                                        <span>Estado</span>
                                                                    </DropdownMenuSubTrigger>
                                                                    <DropdownMenuSubContent>
                                                                        {period.status === "upcoming" && (
                                                                            <DropdownMenuItem
                                                                                disabled={!isYearActive}
                                                                                onClick={() => handleQuickToggleStatus(period.id, "open")}
                                                                                className="gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                title={!isYearActive ? "Debes iniciar el año escolar para poder abrir un periodo." : undefined}
                                                                            >
                                                                                <CheckCircle2 className="size-3.5 text-emerald-600 dark:text-emerald-400" />
                                                                                <span>Abrir periodo</span>
                                                                            </DropdownMenuItem>
                                                                        )}
                                                                        {period.status === "open" && (
                                                                            <>
                                                                                <DropdownMenuItem
                                                                                    onClick={() => handleQuickToggleStatus(period.id, "closed")}
                                                                                    className="gap-2 cursor-pointer"
                                                                                >
                                                                                    <Lock className="size-3.5 text-muted-foreground" />
                                                                                    <span>Cerrar periodo</span>
                                                                                </DropdownMenuItem>
                                                                                <DropdownMenuItem
                                                                                    onClick={() => handleQuickToggleStatus(period.id, "upcoming")}
                                                                                    className="gap-2 cursor-pointer text-amber-600 dark:text-amber-400"
                                                                                    title="Revertir periodo a estado de planeación"
                                                                                >
                                                                                    <RotateCcw className="size-3.5" />
                                                                                    <span>Regresar a planeación</span>
                                                                                </DropdownMenuItem>
                                                                            </>
                                                                        )}
                                                                    </DropdownMenuSubContent>
                                                                </DropdownMenuSub>
                                                            )}

                                                            {!isYearClosed && (
                                                                <>
                                                                    <DropdownMenuSeparator />
                                                                    <DropdownMenuItem
                                                                        disabled={config.periods.length <= 1 || isClosed}
                                                                        onClick={() => handleRemovePeriod(period.id)}
                                                                        className="gap-2 cursor-pointer text-destructive focus:text-destructive focus:bg-destructive/10"
                                                                    >
                                                                        <Trash2 className="size-3.5" />
                                                                        <span>Eliminar</span>
                                                                    </DropdownMenuItem>
                                                                </>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )
                                })}
                            </TableBody>
                            <TableFooter className="bg-muted/15 border-t border-border">
                                <TableRow className="hover:bg-transparent">
                                    <TableCell colSpan={4} className="py-2.5 text-xs text-muted-foreground text-right font-normal">
                                        Ponderación acumulada:
                                    </TableCell>
                                    <TableCell className="py-2.5">
                                        <span
                                            className={cn(
                                                "text-xs font-mono px-2 py-0.5 rounded border inline-flex items-center gap-1.5",
                                                isExact100
                                                    ? "bg-muted/40 text-foreground border-border"
                                                    : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/30"
                                            )}
                                        >
                                            <span className="">{totalWeight}%</span>
                                            {!isExact100 && (
                                                <span className="text-[10px] text-amber-600 dark:text-amber-400 font-sans">
                                                    (debe sumar 100%)
                                                </span>
                                            )}
                                        </span>
                                    </TableCell>
                                    <TableCell className="py-2.5 text-right pr-3">
                                        {!isExact100 && !isYearClosed && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                onClick={handleRedistributeWeights}
                                                disabled={isSaving || config.periods.length === 0}
                                                className="h-6 text-[10px] gap-1 px-2 text-amber-600 hover:text-amber-700 hover:bg-amber-500/10 cursor-pointer font-normal"
                                                title="Distribuir porcentajes equitativamente para sumar 100%"
                                            >
                                                <RotateCcw className="size-2.5" />
                                                <span>Nivelar al 100%</span>
                                            </Button>
                                        )}
                                    </TableCell>
                                </TableRow>
                            </TableFooter>
                        </Table>
                    </div>

                    {/* Banner: Todos los periodos concluidos - Ofrecer cierre oficial del año escolar */}
                    {allPeriodsClosed && !isYearClosed && (
                        <div className="rounded-lg border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="size-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                                    <Lock className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <div className="font-semibold text-foreground text-sm flex items-center gap-2">
                                        <span>Todos los periodos escolares han finalizado</span>
                                        <Badge variant="outline" className="text-[10px] font-normal py-0 px-1.5 text-muted-foreground border-border">
                                            Listo para cierre anual
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Los {config.periods.length} periodos de este ciclo lectivo han sido cerrados formalmente. Puedes proceder a cerrar y asentar de forma definitiva el año escolar {targetYear?.name}.
                                    </p>
                                </div>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => setIsCloseYearDialogOpen(true)}
                                className="h-8 text-xs gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 self-end sm:self-center font-medium"
                            >
                                <Lock className="size-3.5" />
                                <span>Cerrar año escolar</span>
                            </Button>
                        </div>
                    )}

                    {/* Banner: Aviso si el año escolar ya está cerrado */}
                    {isYearClosed && (
                        <div className="rounded-lg border border-border bg-muted/20 p-4 flex items-center gap-3 text-xs">
                            <div className="size-8 rounded-lg bg-muted text-muted-foreground flex items-center justify-center shrink-0">
                                <Lock className="size-4" />
                            </div>
                            <div className="space-y-0.5">
                                <div className="font-semibold text-foreground text-sm flex items-center gap-2">
                                    <span>Año escolar cerrado</span>
                                    <Badge variant="outline" className="text-[10px] font-normal py-0 px-1.5 text-muted-foreground border-border">
                                        Solo lectura
                                    </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">
                                    Este ciclo lectivo ha concluido oficialmente y no admite modificaciones. Todos sus periodos y ponderaciones se encuentran en modo de solo lectura para preservar el historial académico.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Banner sugerencia: Iniciar el primer periodo */}
                    {!isYearClosed && !allPeriodsClosed && !hasActivePeriod && firstUpcomingPeriod && (
                        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                            <div className="flex items-start sm:items-center gap-3">
                                <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
                                    <Sparkles className="size-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <div className="font-semibold text-foreground text-sm flex items-center gap-2">
                                        <span>Estructura de periodos configurada</span>
                                        <Badge variant="outline" className="text-[10px] font-normal py-0 px-1.5 text-muted-foreground border-border">
                                            Ningún periodo en curso
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        {isYearActive ? (
                                            <>Te sugerimos abrir el <strong className="text-foreground font-medium">{firstUpcomingPeriod.name}</strong> cuando comiencen oficialmente las clases del ciclo escolar.</>
                                        ) : (
                                            <>Para abrir el <strong className="text-foreground font-medium">{firstUpcomingPeriod.name}</strong>, primero debes iniciar el año escolar.</>
                                        )}
                                    </p>
                                </div>
                            </div>
                            <Button
                                type="button"
                                size="sm"
                                onClick={() => handleQuickToggleStatus(firstUpcomingPeriod.id, "open")}
                                disabled={isSaving || !isYearActive}
                                title={!isYearActive ? "Debes iniciar el año escolar para poder abrir un periodo." : undefined}
                                className="h-8 text-xs gap-1.5 cursor-pointer bg-primary text-primary-foreground hover:bg-primary/90 shrink-0 self-end sm:self-center font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <CheckCircle2 className="size-3.5" />
                                <span>Abrir {firstUpcomingPeriod.name}</span>
                            </Button>
                        </div>
                    )}
                </div>
            )}

            <CreatePeriodsStructureDialog
                open={isCreateStructureOpen}
                onOpenChange={setIsCreateStructureOpen}
                year={targetYear}
                preset={structurePreset}
                templatePeriods={wsTemplate?.periods || []}
                onSave={handleSaveNewStructure}
            />

            <EditAcademicPeriodDialog
                period={editingPeriod}
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                isYearActive={isYearActive}
                isYearClosed={isYearClosed}
                onSave={handleSavePeriodFromModal}
                isSaving={isSaving}
            />

            <EditAcademicYearDialog
                open={isEditYearOpen}
                onOpenChange={setIsEditYearOpen}
                year={targetYear}
                periods={config?.periods || []}
                onUpdate={async (id, payload) => {
                    await updateYear(id, payload)
                }}
                onSavePeriods={async (updatedPeriods) => {
                    await savePeriods(updatedPeriods)
                    setConfig((prev) => (prev ? { ...prev, periods: updatedPeriods } : prev))
                }}
            />

            <ConfigureWorkspaceCalendarTemplateDialog
                open={isConfigTemplateOpen}
                onOpenChange={setIsConfigTemplateOpen}
                onSaved={refetchWsTemplate}
            />

            <AcademicPeriodDetailSheet
                open={isDetailSheetOpen}
                onOpenChange={setIsDetailSheetOpen}
                period={selectedDetailPeriod}
                yearName={targetYear?.name}
                isYearActive={isYearActive}
                isYearClosed={isYearClosed}
                hasActivePeriod={hasActivePeriod}
                onEdit={handleOpenEditDialog}
                onStatusChange={handleQuickToggleStatus}
            />

            {/* Diálogo de confirmación para cerrar año escolar */}
            {/* SECCIÓN 3: Horario de las clases y días sin clase del colegio */}
            {config.startDate && config.endDate && (
                <ClassCalendarSettings
                    academicYearId={targetYear.id}
                    startDate={config.startDate}
                    endDate={config.endDate}
                    isClosed={targetYear.status === "closed"}
                />
            )}

            <Dialog open={isCloseYearDialogOpen} onOpenChange={setIsCloseYearDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="size-9 rounded-lg bg-muted text-foreground flex items-center justify-center mb-1">
                            <Lock className="size-5" />
                        </div>
                        <DialogTitle className="text-base font-semibold">
                            Cerrar año escolar {targetYear?.name}
                        </DialogTitle>
                        <DialogDescription className="text-xs text-muted-foreground leading-relaxed">
                            Todos los periodos académicos han concluido. Al cerrar el año escolar, el ciclo lectivo quedará finalizado de manera oficial y pasará al registro histórico del colegio.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="rounded-lg border border-border bg-muted/30 p-3 space-y-1.5 text-xs">
                        <div className="font-medium text-foreground">¿Qué implica este cierre?</div>
                        <ul className="list-disc list-inside space-y-1 text-muted-foreground text-[11px]">
                            <li>Se desactiva como año escolar en curso en la plataforma.</li>
                            <li>Los periodos y calificaciones quedan registrados como histórico definitivo.</li>
                            <li>Podrás consultar los informes, actas y boletines en cualquier momento.</li>
                        </ul>
                    </div>

                    <DialogFooter className="gap-2 sm:gap-0 pt-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setIsCloseYearDialogOpen(false)}
                            disabled={isClosingYear}
                            className="text-xs cursor-pointer"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleConfirmCloseAcademicYear}
                            disabled={isClosingYear}
                            className="text-xs gap-1.5 bg-primary text-primary-foreground hover:bg-primary/90 font-medium cursor-pointer"
                        >
                            {isClosingYear ? (
                                <span>Cerrando...</span>
                            ) : (
                                <>
                                    <Lock className="size-3.5" />
                                    <span>Confirmar cierre de año</span>
                                </>
                            )}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
