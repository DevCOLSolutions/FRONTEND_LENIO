"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetDescription,
    SheetFooter,
} from "@workspace/ui/components/sheet"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { parseLocalDate } from "@/components/ui/date-picker"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useUpdateNodeWeight } from "@/hooks/evaluations/use-evaluation-nodes"
import { GradebookColumn, PerformanceLevelDto } from "@/types/gradebook"
import { formatPeriodDate, validatePeriodDates } from "@/lib/current-period"
import { DEFAULT_PERFORMANCE_LEVELS } from "@/components/application/modals/new-class/types"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { cn } from "@workspace/ui/lib/utils"
import { CreateEvaluationGroupDialog } from "./create-evaluation-group-dialog"
import { AddEvaluationActivityDialog } from "./add-evaluation-activity-dialog"
import { sileo } from "sileo"
import {
    Settings,
    Scale,
    Binary,
    Award,
    PieChart,
    Sparkles,
    CheckCircle2,
    AlertTriangle,
    RotateCcw,
    Sliders,
    Save,
    ChevronRight,
    FolderTree,
    FileText,
    Plus,
    Pencil,
    Check,
    CalendarDays,
} from "lucide-react"

interface GradingSettingsSheetProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId?: string | null
    periodName?: string
    selectedPeriodId?: string
    columns?: GradebookColumn[]
}

export type EditablePerformanceLevel = Omit<PerformanceLevelDto, "minScore" | "maxScore"> & {
    minScore: number | string
    maxScore: number | string
}

type RawPerformanceLevel = {
    name?: string
    shortCode?: string | null
    minScore?: number | string
    maxScore?: number | string
    minGrade?: number | string
    maxGrade?: number | string
    isPassing?: boolean
    colorHex?: string
    description?: string | null
}

function formatPerformanceLevels(
    levels: RawPerformanceLevel[],
    decimals: number
): EditablePerformanceLevel[] {
    return levels.map((lvl) => {
        const rawMin = lvl.minScore ?? lvl.minGrade ?? 0
        const rawMax = lvl.maxScore ?? lvl.maxGrade ?? 0
        return {
            name: lvl.name || "",
            shortCode: lvl.shortCode || "",
            minScore: Number(rawMin).toFixed(decimals),
            maxScore: Number(rawMax).toFixed(decimals),
            isPassing: Boolean(lvl.isPassing),
            colorHex: lvl.colorHex || "#3B82F6",
            description: lvl.description || "",
        }
    })
}

function getRoundedExample(val: number, decimals: number, method: string): string {
    if (method === "truncate") {
        const factor = Math.pow(10, decimals)
        const truncated = Math.trunc(val * factor) / factor
        return truncated.toFixed(decimals)
    }
    if (method === "ceiling") {
        const factor = Math.pow(10, decimals)
        const ceiled = Math.ceil(val * factor) / factor
        return ceiled.toFixed(decimals)
    }
    return val.toFixed(decimals)
}

export function GradingSettingsSheet({
    open,
    onOpenChange,
    classId,
    schemeId,
    periodName = "Periodo Actual",
    selectedPeriodId,
    columns = [],
}: GradingSettingsSheetProps) {
    const [activeTab, setActiveTab] = useState<string>("scale")

    // Consultas y Mutaciones de Configuración General (GradingSetup)
    const { data: setup, isLoading: isLoadingSetup } = useClassGradingSetup(classId)
    const updateSetup = useUpdateClassGradingSetup(classId)
    const updateNodeWeight = useUpdateNodeWeight(classId)

    // Estados de Escala y Redondeo
    const [decimalPlaces, setDecimalPlaces] = useState<number>(1)
    const [minGrade, setMinGrade] = useState<number | string>("1.0")
    const [maxGrade, setMaxGrade] = useState<number | string>("5.0")
    const [passingGrade, setPassingGrade] = useState<number | string>("3.0")
    const [roundingMethod, setRoundingMethod] = useState<string>("standard")

    // Fechas de los periodos de la clase (por id del periodo)
    const [periodDates, setPeriodDates] = useState<Record<string, { startDate: string; endDate: string }>>({})
    const [showPeriodErrors, setShowPeriodErrors] = useState(false)

    // Estados de Niveles de Desempeño
    const [performanceLevels, setPerformanceLevels] = useState<EditablePerformanceLevel[]>([])
    const [isEditingPerformance, setIsEditingPerformance] = useState<boolean>(false)

    // 1. Ejes de Evaluación Principales (Nivel Raíz del Periodo)
    const rootEjes = useMemo(() => {
        return columns
            .filter(
                (c: GradebookColumn) =>
                    !c.parentId || c.parentId === "root-general" || c.parentId === selectedPeriodId
            )
            .sort((a: GradebookColumn, b: GradebookColumn) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
    }, [columns, selectedPeriodId])

    // Estado de Ponderaciones (Mapa ID -> Porcentaje)
    const [weightsDraft, setWeightsDraft] = useState<Record<string, number>>({})
    const [openEjes, setOpenEjes] = useState<Record<string, boolean>>({})
    const [openInstruments, setOpenInstruments] = useState<Record<string, boolean>>({})
    const [isSavingWeights, setIsSavingWeights] = useState(false)

    // Estados para diálogos de creación (Ejes, Instrumentos y Actividades)
    const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false)
    const [createGroupParentId, setCreateGroupParentId] = useState<string | null>(null)

    const [isCreateActivityOpen, setIsCreateActivityOpen] = useState(false)
    const [createActivityParentId, setCreateActivityParentId] = useState<string | null>(null)

    const handleOpenCreateEje = () => {
        setCreateGroupParentId(null)
        setIsCreateGroupOpen(true)
    }

    const handleOpenCreateInstrumento = (ejeId: string) => {
        setCreateGroupParentId(ejeId)
        setIsCreateGroupOpen(true)
    }

    const handleOpenCreateActividad = (parentId: string) => {
        setCreateActivityParentId(parentId)
        setIsCreateActivityOpen(true)
    }

    // Cargar pesos iniciales de todas las columnas
    useEffect(() => {
        const draft: Record<string, number> = {}
        for (const c of columns) {
            const pct = c.localWeightPercentage ?? (c.weightBps ? c.weightBps / 100 : 0)
            draft[c.id] = Number(pct.toFixed(2))
        }
        setWeightsDraft(draft)
    }, [columns, open])

    // Agrupaciones de hermanos en el árbol (Ejes, Instrumentos por Eje, Actividades por Instrumento o Eje)
    const siblingGroups = useMemo(() => {
        const groups: Array<{
            id: string
            name: string
            level: "ejes" | "instrumentos" | "actividades"
            items: GradebookColumn[]
        }> = []

        if (rootEjes.length > 0) {
            groups.push({
                id: selectedPeriodId || "root",
                name: "Ejes de evaluación",
                level: "ejes",
                items: rootEjes,
            })
        }

        for (const eje of rootEjes) {
            const childInstruments = columns
                .filter((c: GradebookColumn) => c.parentId === eje.id && c.type === "Group")
                .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
            if (childInstruments.length > 0) {
                groups.push({
                    id: eje.id,
                    name: `Instrumentos de "${eje.name}"`,
                    level: "instrumentos",
                    items: childInstruments,
                })
            }
        }

        const allInstruments = columns.filter(
            (c: GradebookColumn) => c.type === "Group" && rootEjes.every((r) => r.id !== c.id)
        )
        for (const inst of allInstruments) {
            const instActivities = columns
                .filter(
                    (c: GradebookColumn) =>
                        c.parentId === inst.id &&
                        (c.type === "Leaf" || !columns.some((child) => child.parentId === c.id))
                )
                .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
            if (instActivities.length > 0) {
                groups.push({
                    id: inst.id,
                    name: `Actividades de "${inst.name}"`,
                    level: "actividades",
                    items: instActivities,
                })
            }
        }

        return groups
    }, [columns, rootEjes, selectedPeriodId])

    // Suma de porcentajes de los Ejes de evaluación principales
    const rootWeightsSum = useMemo(() => {
        const sum = rootEjes.reduce((acc, curr) => acc + (Number(weightsDraft[curr.id]) || 0), 0)
        return Number(sum.toFixed(2))
    }, [rootEjes, weightsDraft])

    const isRootSum100 = Math.abs(rootWeightsSum - 100) < 0.05
    const isRootSumOver = rootWeightsSum > 100.05
    const isRootSumUnder = rootWeightsSum < 99.95

    // Validación detallada de que cada contenedor sume exactamente 100%
    const groupErrors = useMemo(() => {
        const errors: Array<{ name: string; sum: number; diff: number }> = []
        for (const g of siblingGroups) {
            if (g.items.length === 0) continue
            const sum = g.items.reduce((acc, curr) => acc + (Number(weightsDraft[curr.id]) || 0), 0)
            const roundedSum = Number(sum.toFixed(2))
            if (Math.abs(roundedSum - 100) >= 0.05) {
                errors.push({
                    name: g.name,
                    sum: roundedSum,
                    diff: Number((roundedSum - 100).toFixed(2)),
                })
            }
        }
        return errors
    }, [siblingGroups, weightsDraft])

    const isAllValid = groupErrors.length === 0 && rootEjes.length > 0

    // Distribuir equitativamente cualquier grupo de elementos
    const handleDistributeGroup = (items: GradebookColumn[], groupName?: string) => {
        if (items.length === 0) return
        const count = items.length
        const base = Math.floor((100 / count) * 100) / 100
        const remainder = Number((100 - base * count).toFixed(2))

        setWeightsDraft((prev) => {
            const next = { ...prev }
            items.forEach((item, idx) => {
                next[item.id] = idx === count - 1 ? Number((base + remainder).toFixed(2)) : base
            })
            return next
        })
        sileo.info({
            title: "Distribución equitativa",
            description: `Se distribuyó el 100% en ${groupName || "los elementos"}.`,
            fill: "black",
            styles: {
                title: "text-white!",
                description: "text-white/75!",
            },
        })
    }

    // Actualizar porcentaje individual de cualquier nodo del árbol
    const handleWeightChange = (nodeId: string, val: number) => {
        setWeightsDraft((prev) => ({
            ...prev,
            [nodeId]: val,
        }))
    }

    // Cargar datos de configuración de la clase desde la consulta al backend
    useEffect(() => {
        if (setup) {
            const dec = setup.decimalPlaces ?? 1
            setDecimalPlaces(dec)
            if (setup.minGrade !== undefined) setMinGrade(Number(setup.minGrade).toFixed(dec))
            if (setup.maxGrade !== undefined) setMaxGrade(Number(setup.maxGrade).toFixed(dec))
            if (setup.passingGrade !== undefined) setPassingGrade(Number(setup.passingGrade).toFixed(dec))
            setRoundingMethod(setup.roundingMethod || "standard")
            setPeriodDates(
                Object.fromEntries(
                    (setup.academicPeriods ?? [])
                        .filter((p) => !!p.id)
                        .map((p) => [p.id as string, { startDate: p.startDate?.slice(0, 10) ?? "", endDate: p.endDate?.slice(0, 10) ?? "" }])
                )
            )
            setShowPeriodErrors(false)

            if (setup.performanceLevels && setup.performanceLevels.length > 0) {
                setPerformanceLevels(formatPerformanceLevels(setup.performanceLevels, dec))
            } else {
                setPerformanceLevels([])
            }
            setIsEditingPerformance(false)
        }
    }, [setup, open])

    // Cambiar cantidad de decimales y formatear escala y niveles de desempeño en la UI
    const handleDecimalChange = (dec: number) => {
        setDecimalPlaces(dec)
        const currentMin = Number(minGrade)
        const currentMax = Number(maxGrade)
        const currentPass = Number(passingGrade)
        if (!isNaN(currentMin)) setMinGrade(currentMin.toFixed(dec))
        if (!isNaN(currentMax)) setMaxGrade(currentMax.toFixed(dec))
        if (!isNaN(currentPass)) setPassingGrade(currentPass.toFixed(dec))

        setPerformanceLevels((prev) =>
            prev.map((lvl) => ({
                ...lvl,
                minScore: isNaN(Number(lvl.minScore)) ? lvl.minScore : Number(lvl.minScore).toFixed(dec),
                maxScore: isNaN(Number(lvl.maxScore)) ? lvl.maxScore : Number(lvl.maxScore).toFixed(dec),
            }))
        )
    }



    // Periodos con las fechas que se están editando, y sus errores
    const periodsDraft = useMemo(
        () =>
            (setup?.academicPeriods ?? []).map((p) => {
                const d = p.id ? periodDates[p.id] : undefined
                return p.isClosed || !p.id || !d ? p : { ...p, startDate: d.startDate || null, endDate: d.endDate || null }
            }),
        [setup, periodDates]
    )
    const yearStart = setup?.academicYearStartDate?.slice(0, 10)
    const yearEnd = setup?.academicYearEndDate?.slice(0, 10)
    const periodErrors = useMemo(
        () => validatePeriodDates(periodsDraft, { startDate: yearStart, endDate: yearEnd }),
        [periodsDraft, yearStart, yearEnd]
    )

    // Guardar Configuración General (Escala, Decimales, Niveles)
    const handleSaveGeneralSetup = async (e: React.FormEvent) => {
        e.preventDefault()

        const numMin = Number(minGrade)
        const numMax = Number(maxGrade)
        const numPass = Number(passingGrade)

        if (isNaN(numMin) || isNaN(numMax) || isNaN(numPass)) {
            sileo.error({
                title: "Valores inválidos", description: "Verifica los valores numéricos de la escala.", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (numMin >= numMax) {
            sileo.error({
                title: "Escala inválida", description: "La nota mínima debe ser menor a la máxima.", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }
        if (numPass < numMin || numPass > numMax) {
            sileo.error({
                title: "Nota aprobatoria inválida", description: "La nota aprobatoria debe estar dentro de la escala.", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (Object.keys(periodErrors).length > 0) {
            setShowPeriodErrors(true)
            setActiveTab("periods")
            sileo.error({ title: "Revisa las fechas de los periodos", description: Object.values(periodErrors)[0] })
            return
        }

        try {
            const formattedPerformanceLevels: PerformanceLevelDto[] = performanceLevels.map((lvl) => ({
                name: lvl.name,
                shortCode: lvl.shortCode,
                minScore: Number(Number(lvl.minScore).toFixed(decimalPlaces)),
                maxScore: Number(Number(lvl.maxScore).toFixed(decimalPlaces)),
                isPassing: Boolean(lvl.isPassing),
                colorHex: lvl.colorHex,
                description: lvl.description,
            }))

            await updateSetup.mutateAsync({
                minGrade: numMin,
                maxGrade: numMax,
                passingGrade: numPass,
                decimalPlaces,
                gradingScaleType: 1,
                roundingMethod,
                academicPeriods: periodsDraft,
                evaluationCategories: setup?.evaluationCategories || [],
                performanceLevels: formattedPerformanceLevels,
            })

            sileo.success({
                title: "Configuración guardada",
                description: "Se actualizaron la escala de valoración, precisión y niveles de desempeño.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al guardar",
                description: err?.message || "No se pudo actualizar la configuración evaluativa.",
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    // Guardar Ponderaciones de Componentes del Periodo con Validación 100% en todos los niveles
    const handleSaveWeights = async () => {
        if (!schemeId) {
            sileo.error({
                title: "Error", description: "No se encontró el esquema de evaluación activo.", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (!isAllValid) {
            const firstError = groupErrors[0]
            sileo.error({
                title: "Distribución incompleta",
                description: firstError
                    ? `En ${firstError.name}: la suma actual es ${firstError.sum}% (debe ser 100.0%).`
                    : "Todos los niveles deben sumar exactamente 100.0%.",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        setIsSavingWeights(true)
        try {
            // Guardar ponderaciones para cada grupo de hermanos que tenga elementos
            const savePromises = siblingGroups.map((g) => {
                const first = g.items[0]!
                const firstBps = Math.round((Number(weightsDraft[first.id]) || 0) * 100)
                const siblings = g.items.slice(1).map((item) => ({
                    nodeId: item.id,
                    weightBps: Math.round((Number(weightsDraft[item.id]) || 0) * 100),
                }))
                return updateNodeWeight.mutateAsync({
                    schemeId,
                    nodeId: first.id,
                    payload: {
                        newWeightBps: firstBps,
                        siblingWeightAdjustments: siblings,
                    },
                })
            })

            await Promise.all(savePromises)

            sileo.success({
                title: "Porcentajes actualizados",
                description: "Se guardó con éxito la ponderación de todos los ejes, instrumentos y actividades.",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: any) {
            sileo.error({
                title: "Error al actualizar porcentajes",
                description: err?.message || "Ocurrió un error al guardar las ponderaciones en la base de datos.",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } finally {
            setIsSavingWeights(false)
        }
    }

    // Restablecer niveles de desempeño por defecto
    const handleResetPerformanceLevels = () => {
        const sourceLevels =
            setup?.performanceLevels && setup.performanceLevels.length > 0
                ? setup.performanceLevels
                : DEFAULT_PERFORMANCE_LEVELS
        setPerformanceLevels(formatPerformanceLevels(sourceLevels, decimalPlaces))
        sileo.info({
            title: "Niveles restablecidos",
            description: "Se recargaron los niveles de desempeño de la configuración de la clase.",
            styles: {
                title: "text-white!",
                description: "text-white/75!",
            },
        })
    }

    const handleUpdateLevelRange = (idx: number, min: number | string, max: number | string) => {
        setPerformanceLevels((prev) => {
            const next = [...prev]
            next[idx] = { ...next[idx]!, minScore: min, maxScore: max }
            return next
        })
    }

    const stepValue = decimalPlaces === 0 ? "1" : decimalPlaces === 1 ? "0.1" : "0.01"
    const delta = decimalPlaces === 0 ? 1 : decimalPlaces === 1 ? 0.1 : 0.01
    const numMin = Number(minGrade) || 1
    const numMax = Number(maxGrade) || 5
    const numPass = Number(passingGrade) || 3
    const maxFailingGrade = Math.max(numMin, Number((numPass - delta).toFixed(decimalPlaces)))

    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent
                side="right"
                className="w-full sm:max-w-xl md:min-w-2xl p-0 flex flex-col h-full bg-background border-l border-border shadow-2xl"
            >
                {/* Cabecera del Sidebar */}
                <SheetHeader className="p-6 pb-4 border-b border-border space-y-1">
                    <SheetTitle className="text-lg font-semibold text-foreground">
                        Configuraciones de Evaluación
                    </SheetTitle>
                    <SheetDescription className="text-xs text-muted-foreground">
                        Ajusta escalas, decimales, niveles de desempeño y ponderación del periodo.
                    </SheetDescription>
                </SheetHeader>

                {/* Contenido Modular en Pestañas */}
                <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
                    {/* Barra de Navegación de Pestañas */}
                    <div className="px-6 pt-3 pb-1">
                        <TabsList className="w-full">
                            <TabsTrigger value="scale" className="text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer">
                                <Scale className="size-3.5" />
                                <span className="hidden sm:inline">Escala de valoración</span>
                            </TabsTrigger>

                            <TabsTrigger value="performance" className="text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer">
                                <Award className="size-3.5" />
                                <span className="hidden sm:inline">Desempeños</span>
                            </TabsTrigger>
                            <TabsTrigger value="periods" className="text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer">
                                <CalendarDays className="size-3.5" />
                                <span className="hidden sm:inline">Periodos</span>
                            </TabsTrigger>
                            <TabsTrigger value="weights" className="text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer">
                                <PieChart className="size-3.5" />
                                <span className="hidden sm:inline">Porcentajes</span>
                            </TabsTrigger>
                        </TabsList>
                    </div>

                    {/* Contenedor con Scroll para el cuerpo */}
                    <div className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
                        {/* TAB 1: ESCALA DE VALORACIÓN Y APROBACIÓN */}
                        <TabsContent value="scale" className="m-0 space-y-5 ">
                            <div className="p-3 space-y-4 border rounded-lg">
                                <div className="flex items-center gap-2 text-sm font-medium mb-6">
                                    <span>Rango Numérico y Nota de Aprobación</span>
                                </div>

                                <div className="grid grid-cols-3 gap-3">
                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Nota Mínima <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            type="number"
                                            step={stepValue}
                                            value={minGrade}
                                            onChange={(e) => setMinGrade(e.target.value)}
                                            onBlur={() => {
                                                const n = Number(minGrade)
                                                if (!isNaN(n)) setMinGrade(n.toFixed(decimalPlaces))
                                            }}
                                            className="font-bold text-center rounded-xl bg-white dark:bg-slate-900"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs">
                                            Nota Máxima <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            type="number"
                                            step={stepValue}
                                            value={maxGrade}
                                            onChange={(e) => setMaxGrade(e.target.value)}
                                            onBlur={() => {
                                                const n = Number(maxGrade)
                                                if (!isNaN(n)) setMaxGrade(n.toFixed(decimalPlaces))
                                            }}
                                            className="font-bold text-center rounded-xl bg-white dark:bg-slate-900"
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label className="text-xs text-emerald-700">
                                            Nota Aprobatoria <span className="text-destructive">*</span>
                                        </Label>
                                        <Input
                                            type="number"
                                            step={stepValue}
                                            value={passingGrade}
                                            onChange={(e) => setPassingGrade(e.target.value)}
                                            onBlur={() => {
                                                const n = Number(passingGrade)
                                                if (!isNaN(n)) setPassingGrade(n.toFixed(decimalPlaces))
                                            }}
                                            className="font-black text-center rounded-xl bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700"
                                        />
                                    </div>
                                </div>

                                {/* Visualizador de Escala con Barra de Estado */}
                                <div className="pt-2 space-y-2">
                                    <div className="flex items-center justify-between text-[11px] ">
                                        <span className="text-red-600 dark:text-red-400">
                                            Reprobatorio: {numMin.toFixed(decimalPlaces)} a {maxFailingGrade.toFixed(decimalPlaces)}
                                        </span>
                                        <span className="text-emerald-600 dark:text-emerald-400 ">
                                            Aprobatorio: {numPass.toFixed(decimalPlaces)} a {numMax.toFixed(decimalPlaces)}
                                        </span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex">
                                        <div
                                            className="h-full bg-red-500/80 transition-all"
                                            style={{
                                                width: `${Math.max(5, ((numPass - numMin) / (numMax - numMin || 1)) * 100)}%`,
                                            }}
                                        />
                                        <div className="h-full bg-emerald-500 flex-1 transition-all" />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 px-3 space-y-4 border rounded-lg py-3">
                                <div className="flex items-center gap-2 text-sm font-medium mb-6">
                                    <span>Precisión Numérica y Método de Aproximación</span>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2 col-span-2">
                                        <Label className="text-xs">
                                            Cantidad de Decimales
                                        </Label>
                                        <div className="grid grid-cols-3 gap-2">
                                            {[0, 1, 2].map((dec) => (
                                                <button
                                                    key={dec}
                                                    type="button"
                                                    onClick={() => handleDecimalChange(dec)}
                                                    className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all cursor-pointer flex flex-col items-center gap-0.5 ${decimalPlaces === dec
                                                        ? "!bg-gradient-to-r !from-[#19303E] !to-[#1D5969] !text-white"
                                                        : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-400"
                                                        }`}
                                                >
                                                    <span>{dec}</span>
                                                    <span className="text-[10px] opacity-75">
                                                        {dec === 0 ? "Entero" : `${dec} dec.`}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div className="space-y-2 col-span-2 ">
                                        <div className="">
                                            <Label className="text-xs ">
                                                Método de Redondeo
                                            </Label>

                                        </div>
                                        {/* Preview de Ejemplo */}
                                        <div className="flex gap-2">
                                            <Select value={roundingMethod} onValueChange={setRoundingMethod}>
                                                <SelectTrigger className="rounded-lg bg-white">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="standard" className="text-xs">
                                                        Redondeo Matemático (Half-Up)
                                                    </SelectItem>
                                                    <SelectItem value="truncate" className="text-xs">
                                                        Truncamiento Directo (Sin Redondeo)
                                                    </SelectItem>
                                                    <SelectItem value="ceiling" className="text-xs">
                                                        Hacia Arriba (Ceiling)
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                            <div className="w-full px-3 rounded-lg border  flex items-center justify-between text-xs">
                                                <span className="text-slate-500 font-medium">Ejemplo con valor 3.456:</span>
                                                <span className="font-mono font-black text-slate-900 dark:text-white bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                                    {getRoundedExample(3.456, decimalPlaces, roundingMethod)}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </TabsContent>

                        {/* TAB 3: NIVELES DE DESEMPEÑO (BAJO, BÁSICO, ALTO, SUPERIOR) */}
                        <TabsContent value="performance" className="m-0 focus-visible:outline-none border border-border rounded-lg bg-background overflow-hidden">
                            <div className="flex items-center justify-between px-3.5 py-3 border-b border-border">
                                <div>
                                    <div className="text-xs font-medium text-foreground">
                                        Equivalencia con la escala de valoración nacional
                                    </div>
                                    <div className="text-[11px] text-muted-foreground">
                                        {performanceLevels.length > 0
                                            ? `Rangos cuantitativos para cada nivel de desempeño (${performanceLevels.length} niveles)`
                                            : "Define los rangos cuantitativos para cada nivel de desempeño"}
                                    </div>
                                </div>

                                {performanceLevels.length > 0 && (
                                    <Button
                                        type="button"
                                        variant={isEditingPerformance ? "secondary" : "outline"}
                                        size="sm"
                                        onClick={() => setIsEditingPerformance(!isEditingPerformance)}
                                        className="h-7 text-xs px-2.5 rounded-md gap-1.5 cursor-pointer"
                                    >
                                        {isEditingPerformance ? (
                                            <>
                                                <Check className="size-3 text-primary" />
                                                <span>Listo</span>
                                            </>
                                        ) : (
                                            <>
                                                <Pencil className="size-3 text-muted-foreground" />
                                                <span>Editar</span>
                                            </>
                                        )}
                                    </Button>
                                )}
                            </div>

                            {performanceLevels.length === 0 ? (
                                /* ESTADO VACÍO: INVITANDO A LLENAR SI NO HAY DESEMPEÑOS */
                                <div className="p-8 flex flex-col items-center justify-center text-center space-y-3">
                                    <div className="size-10 rounded-full bg-muted/50 flex items-center justify-center text-muted-foreground">
                                        <Award className="size-5" />
                                    </div>
                                    <div className="space-y-1 max-w-sm">
                                        <div className="text-xs font-medium text-foreground">
                                            Sin niveles de desempeño configurados
                                        </div>
                                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                                            Esta clase aún no cuenta con escalas de desempeño (Bajo, Básico, Alto, Superior) para categorizar las valoraciones de los estudiantes.
                                        </p>
                                    </div>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={() => {
                                            const formatted = formatPerformanceLevels(DEFAULT_PERFORMANCE_LEVELS, decimalPlaces)
                                            setPerformanceLevels(formatted)
                                            setIsEditingPerformance(true)
                                            sileo.info({
                                                title: "Niveles cargados",
                                                description: "Se cargaron los niveles estándar. Revisa y ajusta los rangos si es necesario.",
                                                fill: "black",
                                                styles: {
                                                    title: "text-white!",
                                                    description: "text-white/75!",
                                                },
                                            })
                                        }}
                                        className="h-8 text-xs rounded-md gap-1.5 cursor-pointer mt-1"
                                    >
                                        <Plus className="size-3.5" />
                                        <span>Configurar Niveles de Desempeño</span>
                                    </Button>
                                </div>
                            ) : (
                                /* LISTA DE DESEMPEÑOS: VISUALIZACIÓN O EDICIÓN */
                                <div className="p-3 space-y-2">
                                    {performanceLevels.map((lvl, idx) => (
                                        <div
                                            key={lvl.shortCode || idx}
                                            className="p-2.5 bg-muted/20 rounded-lg border border-border flex items-center justify-between gap-3 text-xs"
                                        >
                                            <div className="flex items-center gap-2.5 min-w-0 flex-1">
                                                <span
                                                    className="size-2.5 rounded-full shrink-0 ring-1 ring-black/10 dark:ring-white/20"
                                                    style={{ backgroundColor: lvl.colorHex || "#3B82F6" }}
                                                />
                                                <div className="min-w-0">
                                                    <div className="font-medium text-foreground truncate">
                                                        {lvl.name}
                                                    </div>
                                                    <div className="text-[11px] text-muted-foreground flex items-center gap-1.5">
                                                        <span>{lvl.isPassing ? "Aprobatorio" : "Reprobatorio"}</span>
                                                        <span>•</span>
                                                        <span className="font-mono">{lvl.shortCode}</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {isEditingPerformance ? (
                                                <div className="flex items-center gap-1.5 shrink-0">
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-muted-foreground text-[10px]">De:</span>
                                                        <Input
                                                            type="number"
                                                            step={stepValue}
                                                            value={lvl.minScore}
                                                            onChange={(e) =>
                                                                handleUpdateLevelRange(idx, e.target.value, lvl.maxScore)
                                                            }
                                                            onBlur={() => {
                                                                const n = Number(lvl.minScore)
                                                                if (!isNaN(n)) {
                                                                    handleUpdateLevelRange(idx, n.toFixed(decimalPlaces), lvl.maxScore)
                                                                }
                                                            }}
                                                            className="w-16 text-center rounded-md bg-background"
                                                        />
                                                    </div>
                                                    <span className="text-muted-foreground text-xs">—</span>
                                                    <div className="flex items-center gap-1">
                                                        <span className="text-muted-foreground text-[10px]">Hasta:</span>
                                                        <Input
                                                            type="number"
                                                            step={stepValue}
                                                            value={lvl.maxScore}
                                                            onChange={(e) =>
                                                                handleUpdateLevelRange(idx, lvl.minScore, e.target.value)
                                                            }
                                                            onBlur={() => {
                                                                const n = Number(lvl.maxScore)
                                                                if (!isNaN(n)) {
                                                                    handleUpdateLevelRange(idx, lvl.minScore, n.toFixed(decimalPlaces))
                                                                }
                                                            }}
                                                            className="w-16 text-center rounded-md bg-background"
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 shrink-0">
                                                    <Badge
                                                        variant="outline"
                                                        className="text-xs font-medium px-2 py-0.5 rounded-md border-border bg-background"
                                                    >
                                                        {Number(lvl.minScore).toFixed(decimalPlaces)} — {Number(lvl.maxScore).toFixed(decimalPlaces)}
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </TabsContent>

                        {/* TAB: FECHAS DE LOS PERIODOS */}
                        <TabsContent value="periods" className="m-0 space-y-4 focus-visible:outline-none">
                            <p className="text-sm text-muted-foreground">
                                Con las fechas de tus periodos, Lenio sabe en cuál estás y organiza la asistencia por periodo.
                                {yearStart && yearEnd && <> Deben estar dentro del año escolar ({formatPeriodDate(yearStart)} al {formatPeriodDate(yearEnd)}).</>}
                            </p>
                            {(setup?.academicPeriods ?? []).filter((p) => !!p.id).length === 0 ? (
                                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                                    Esta clase aún no tiene periodos.
                                </p>
                            ) : (
                                (setup?.academicPeriods ?? [])
                                    .filter((p) => !!p.id)
                                    .map((p) => {
                                        const id = p.id as string
                                        const value = periodDates[id] ?? { startDate: "", endDate: "" }
                                        const error = showPeriodErrors ? periodErrors[id] : undefined
                                        return (
                                            <div key={id} className="space-y-3 rounded-lg border border-border p-3">
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-sm font-medium text-foreground">{p.name}</span>
                                                    {p.isClosed ? <Badge variant="secondary">Cerrado</Badge> : <Badge variant="outline">{p.weightPercentage}%</Badge>}
                                                </div>
                                                <div className="space-y-1.5">
                                                    <Label htmlFor={`period-range-${id}`}>Fechas del periodo</Label>
                                                    <DateRangePicker
                                                        id={`period-range-${id}`}
                                                        startDate={value.startDate}
                                                        endDate={value.endDate}
                                                        minDate={parseLocalDate(yearStart)}
                                                        maxDate={parseLocalDate(yearEnd)}
                                                        disabled={p.isClosed}
                                                        aria-invalid={!!error}
                                                        onChange={(range) => setPeriodDates((prev) => ({ ...prev, [id]: { ...value, ...range } }))}
                                                    />
                                                </div>
                                                {error && <p className="text-xs text-destructive">{error}</p>}
                                            </div>
                                        )
                                    })
                            )}
                        </TabsContent>

                        {/* TAB 4: EDITOR MASIVO DE PORCENTAJES EN MODO ÁRBOL */}
                        <TabsContent value="weights" className="m-0 px-3 py-3 focus-visible:outline-none  border rounded-lg">
                            <div>
                                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ">
                                    <div>
                                        <div className="font-medium flex items-center gap-2">

                                            <span>Ponderación del Periodo - {periodName}</span>
                                        </div>
                                    </div>
                                    {/*  
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDistributeGroup(rootEjes, "Ejes de evaluación")}
                                            disabled={rootEjes.length === 0}
                                            className="h-8 text-xs gap-1.5 rounded-lg border cursor-pointer font-medium"
                                        >
                                            <Sparkles className="size-3.5 text-amber-500" />
                                            <span>Distribuir Ejes (100%)</span>
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="default"
                                            size="sm"
                                            onClick={handleOpenCreateEje}
                                            disabled={!schemeId}
                                            className="h-8 text-xs gap-1.5 rounded-lg !bg-[#19303E] dark:!bg-emerald-600 !text-white cursor-pointer font-medium shadow-xs"
                                        >
                                            <Plus className="size-3.5" />
                                            <span>Nuevo Eje</span>
                                        </Button>
                                    </div>*/}
                                </div>

                                {/* BANNER DINÁMICO DE SUMA Y VALIDACIÓN */}
                                {rootEjes.length > 0 && (
                                    <div
                                        className={`p-3.5 mb-3 rounded-lg border flex items-center justify-between transition-all ${isAllValid
                                            ? "bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-950/40 dark:border-emerald-800 dark:text-emerald-200"
                                            : isRootSumOver
                                                ? "bg-red-50 border-red-200 text-red-900 dark:bg-red-950/40 dark:border-red-800 dark:text-red-200"
                                                : "bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/40 dark:border-amber-800 dark:text-amber-200"
                                            }`}
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            {isAllValid ? (
                                                <CheckCircle2 className="size-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                            ) : (
                                                <AlertTriangle
                                                    className={`size-5 shrink-0 ${isRootSumOver ? "text-red-600" : "text-amber-600"}`}
                                                />
                                            )}
                                            <div className="min-w-0">
                                                <div className="">
                                                    {isAllValid
                                                        ? "Ponderación equilibrada al 100.0% en los ejes de evaluación."
                                                        : !isRootSum100
                                                            ? `Los Ejes de evaluación suman ${rootWeightsSum}% (deben sumar 100.0%)`
                                                            : `${groupErrors[0]?.name || "Incompleto"} suma ${groupErrors[0]?.sum}% (debe sumar 100.0%)`}
                                                </div>
                                                <div className="text-xs opacity-80 truncate">
                                                    {isAllValid
                                                        ? "Estructura válida lista para calcular notas definitivas."
                                                        : !isRootSum100
                                                            ? isRootSumOver
                                                                ? `Debes reducir ${Number((rootWeightsSum - 100).toFixed(2))}% en los ejes principales.`
                                                                : `Faltan ${Number((100 - rootWeightsSum).toFixed(2))}% para completar el 100% de los ejes.`
                                                            : `Ajusta los porcentajes internos para que sumen exactamente 100.0%.`}
                                                </div>
                                            </div>
                                        </div>

                                        <Badge
                                            className={`text-xs font-black px-2.5 py-1 rounded-lg shrink-0 ${isAllValid
                                                ? "bg-emerald-600 text-white"
                                                : isRootSumOver
                                                    ? "bg-red-600 text-white"
                                                    : "bg-amber-600 text-white"
                                                }`}
                                        >
                                            Ejes: {rootWeightsSum}%
                                        </Badge>
                                    </div>
                                )}

                                {/* ÁRBOL JERÁRQUICO CON COLLAPSIBLES */}
                                {rootEjes.length === 0 ? (
                                    <div className="p-8 text-center bg-muted-foreground/5 rounded-lg border text-xs text-muted-foreground space-y-3">
                                        <p>No hay ejes de evaluación creados en este periodo aún.</p>
                                        <Button
                                            type="button"
                                            variant="default"
                                            size="sm"
                                            onClick={handleOpenCreateEje}
                                            disabled={!schemeId}
                                            className="h-8 text-xs gap-1.5 rounded-lg !bg-[#19303E] dark:!bg-emerald-600 !text-white cursor-pointer font-medium shadow-xs"
                                        >
                                            <Plus className="size-3.5" />
                                            <span>Crear el primer eje de Evaluación</span>
                                        </Button>
                                    </div>
                                ) : (
                                    <div className="space-y-2.5">
                                        {rootEjes.map((eje, ejeIdx) => {
                                            const childInstruments = columns
                                                .filter(
                                                    (c: GradebookColumn) =>
                                                        c.parentId === eje.id && c.type === "Group"
                                                )
                                                .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))

                                            const totalActivitiesInEje = childInstruments.reduce(
                                                (sum, inst) =>
                                                    sum +
                                                    columns.filter(
                                                        (c: GradebookColumn) =>
                                                            c.parentId === inst.id &&
                                                            (c.type === "Leaf" || !columns.some((child) => child.parentId === c.id))
                                                    ).length,
                                                0
                                            )
                                            const isEjeOpen = openEjes[eje.id] ?? true

                                            return (
                                                <Collapsible
                                                    key={eje.id}
                                                    open={isEjeOpen}
                                                    onOpenChange={(openVal) =>
                                                        setOpenEjes((prev) => ({
                                                            ...prev,
                                                            [eje.id]: openVal,
                                                        }))
                                                    }
                                                    className="border rounded-lg bg-muted-foreground/5 dark:bg-slate-800/40 overflow-hidden"
                                                >
                                                    {/* NIVEL A: EJE DE EVALUACIÓN */}
                                                    <div className="p-3 flex items-center justify-between gap-3">
                                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                                            <CollapsibleTrigger asChild>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    className="h-7 w-7 p-0 cursor-pointer text-muted-foreground hover:text-foreground shrink-0"
                                                                >
                                                                    <ChevronRight
                                                                        className={cn(
                                                                            "size-4 transition-transform duration-200",
                                                                            isEjeOpen && "rotate-90"
                                                                        )}
                                                                    />
                                                                </Button>
                                                            </CollapsibleTrigger>
                                                            <span className="size-6 rounded-lg !bg-gradient-to-r !from-[#19303E] !to-[#1D5969] !text-white text-xs font-bold flex items-center justify-center shrink-0">
                                                                {ejeIdx + 1}
                                                            </span>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                                    <span className="text-xs font-bold text-foreground truncate">
                                                                        {eje.name}
                                                                    </span>
                                                                    <Badge
                                                                        variant="outline"
                                                                        className="text-[10px] px-1.5 py-0 h-4 font-normal text-muted-foreground"
                                                                    >
                                                                        Eje de evaluación
                                                                    </Badge>
                                                                </div>
                                                                <div className="text-[10px] text-muted-foreground">
                                                                    {childInstruments.length > 0 ? (
                                                                        <>
                                                                            {childInstruments.length} instrumento{childInstruments.length > 1 ? "s" : ""}
                                                                            {totalActivitiesInEje > 0 && ` • ${totalActivitiesInEje} actividad${totalActivitiesInEje > 1 ? "es" : ""}`}
                                                                        </>
                                                                    ) : (
                                                                        "Sin instrumentos de evaluación aún"
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Porcentaje editable del Eje */}
                                                        <div className="flex items-center gap-1.5 shrink-0">
                                                            <Input
                                                                type="number"
                                                                step="0.01"
                                                                min="0"
                                                                max="100"
                                                                value={weightsDraft[eje.id] ?? 0}
                                                                onChange={(e) =>
                                                                    handleWeightChange(
                                                                        eje.id,
                                                                        Number(e.target.value)
                                                                    )
                                                                }
                                                                className="w-20 text-center font-bold rounded-lg bg-white dark:bg-slate-900 border"
                                                            />
                                                            <span className="text-xs font-bold text-muted-foreground">%</span>
                                                        </div>
                                                    </div>

                                                    {/* CONTENIDO DEL EJE: SOLO INSTRUMENTOS DE EVALUACIÓN */}
                                                    <CollapsibleContent className="px-3 pb-3 pt-0 space-y-2 border-t border-border/40 bg-white/40 dark:bg-slate-900/30">
                                                        {childInstruments.length === 0 ? (
                                                            <div className="py-3 text-center text-xs  space-y-2.5">
                                                                <div>No hay instrumentos de evaluación dentro de este eje aún.</div>
                                                                <div className="flex items-center justify-center gap-2">
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleOpenCreateInstrumento(eje.id)}
                                                                        disabled={!schemeId}
                                                                        className=""
                                                                    >
                                                                        <Plus className="size-3" />
                                                                        <span>Nuevo Instrumento</span>
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="space-y-2 pt-2">
                                                                {/* NIVEL B: INSTRUMENTOS DE EVALUACIÓN */}
                                                                {childInstruments.map((inst) => {
                                                                    const instActivities = columns
                                                                        .filter(
                                                                            (c: GradebookColumn) =>
                                                                                c.parentId === inst.id &&
                                                                                (c.type === "Leaf" || !columns.some((child) => child.parentId === c.id))
                                                                        )
                                                                        .sort(
                                                                            (a, b) =>
                                                                                (a.orderIndex ?? 0) -
                                                                                (b.orderIndex ?? 0)
                                                                        )
                                                                    const isInstOpen =
                                                                        openInstruments[inst.id] ?? false

                                                                    return (
                                                                        <Collapsible
                                                                            key={inst.id}
                                                                            open={isInstOpen}
                                                                            onOpenChange={(openVal) =>
                                                                                setOpenInstruments(
                                                                                    (prev) => ({
                                                                                        ...prev,
                                                                                        [inst.id]: openVal,
                                                                                    })
                                                                                )
                                                                            }
                                                                            className="ml-3 sm:ml-5 border rounded-lg bg-white/80 dark:bg-slate-800/60 overflow-hidden"
                                                                        >
                                                                            <div className="p-2.5 flex items-center justify-between gap-2.5">
                                                                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                                    <CollapsibleTrigger asChild>
                                                                                        <Button
                                                                                            type="button"
                                                                                            variant="ghost"
                                                                                            size="sm"
                                                                                            className="h-6 w-6 p-0 cursor-pointer text-muted-foreground hover:text-foreground shrink-0"
                                                                                        >
                                                                                            <ChevronRight
                                                                                                className={cn(
                                                                                                    "size-3.5 transition-transform duration-200",
                                                                                                    isInstOpen &&
                                                                                                    "rotate-90"
                                                                                                )}
                                                                                            />
                                                                                        </Button>
                                                                                    </CollapsibleTrigger>

                                                                                    <div className="min-w-0 flex-1">
                                                                                        <div className="flex items-center gap-1.5 flex-wrap">
                                                                                            <span className="text-xs font-semibold text-foreground truncate">
                                                                                                {inst.name}
                                                                                            </span>
                                                                                            <Badge
                                                                                                variant="outline"
                                                                                                className="text-muted-foreground text-[10px]"
                                                                                            >
                                                                                                Instrumento
                                                                                            </Badge>
                                                                                        </div>
                                                                                        <div className="text-[10px] text-muted-foreground">
                                                                                            {instActivities.length} actividad{instActivities.length > 1 ? "es" : ""}
                                                                                        </div>
                                                                                    </div>
                                                                                </div>

                                                                                {/* Porcentaje editable del Instrumento */}
                                                                                <div className="flex items-center gap-1.5 shrink-0">
                                                                                    <Input
                                                                                        type="number"
                                                                                        step="0.01"
                                                                                        min="0"
                                                                                        max="100"
                                                                                        value={
                                                                                            weightsDraft[inst.id] ?? 0
                                                                                        }
                                                                                        onChange={(e) =>
                                                                                            handleWeightChange(
                                                                                                inst.id,
                                                                                                Number(e.target.value)
                                                                                            )
                                                                                        }
                                                                                        className="w-20 text-center font-semibold rounded-md bg-white dark:bg-slate-900 border"
                                                                                    />
                                                                                    <span className="text-xs font-medium text-muted-foreground">%</span>
                                                                                </div>
                                                                            </div>

                                                                            {/* NIVEL C: ACTIVIDADES DENTRO DEL INSTRUMENTO */}
                                                                            <CollapsibleContent className="px-3 pb-2.5 pt-0 border-t border-border/30 bg-muted-foreground/5 dark:bg-slate-900/40">
                                                                                {instActivities.length === 0 ? (
                                                                                    <div className="py-2.5 text-center text-[11px] space-y-2">
                                                                                        <div>No hay actividades en este instrumento aún.</div>
                                                                                        <Button
                                                                                            type="button"
                                                                                            variant="outline"
                                                                                            size="sm"
                                                                                            onClick={() => handleOpenCreateActividad(inst.id)}
                                                                                            disabled={!schemeId}
                                                                                            className="text-[10px] "
                                                                                        >
                                                                                            <Plus className="size-2.5" />
                                                                                            <span>Añadir Actividad</span>
                                                                                        </Button>
                                                                                    </div>
                                                                                ) : (
                                                                                    <div className="space-y-1.5 pt-2">
                                                                                        {instActivities.map((act) => (
                                                                                            <div
                                                                                                key={act.id}
                                                                                                className="ml-3 sm:ml-5 p-2 rounded-md bg-white dark:bg-slate-900 border border-border/60 flex items-center justify-between gap-2"
                                                                                            >
                                                                                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                                                    <FileText className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                                                                                    <span className="text-xs font-medium text-foreground truncate">
                                                                                                        {act.name}
                                                                                                    </span>
                                                                                                    <Badge
                                                                                                        variant="outline"
                                                                                                        className="text-[9px] px-1 py-0 h-3.5 font-normal text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800 shrink-0"
                                                                                                    >
                                                                                                        Actividad
                                                                                                    </Badge>
                                                                                                </div>
                                                                                                <div className="flex items-center gap-1.5 shrink-0">
                                                                                                    <Input
                                                                                                        type="number"
                                                                                                        step="0.01"
                                                                                                        min="0"
                                                                                                        max="100"
                                                                                                        value={
                                                                                                            weightsDraft[act.id] ?? 0
                                                                                                        }
                                                                                                        onChange={(e) =>
                                                                                                            handleWeightChange(
                                                                                                                act.id,
                                                                                                                Number(e.target.value)
                                                                                                            )
                                                                                                        }
                                                                                                        className="w-20 text-center font-medium rounded-md bg-white dark:bg-slate-900 border"
                                                                                                    />
                                                                                                    <span className="text-xs text-muted-foreground">%</span>
                                                                                                </div>
                                                                                            </div>
                                                                                        ))}

                                                                                        <div className="pt-1.5 flex items-center">
                                                                                            <Button
                                                                                                type="button"
                                                                                                variant="outline"
                                                                                                size="sm"
                                                                                                onClick={() => handleOpenCreateActividad(inst.id)}
                                                                                                disabled={!schemeId}
                                                                                                className="h-6 text-[10px] gap-1 rounded-md border text-emerald-700 border-emerald-200 dark:text-emerald-300 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 cursor-pointer font-medium"
                                                                                            >
                                                                                                <Plus className="size-2.5" />
                                                                                                <span>Añadir Actividad</span>
                                                                                            </Button>
                                                                                        </div>
                                                                                    </div>
                                                                                )}
                                                                            </CollapsibleContent>
                                                                        </Collapsible>
                                                                    )
                                                                })}

                                                                {/* Botón al pie del eje para agregar más instrumentos */}
                                                                <div className="pt-2 flex items-center gap-2 border-t border-dashed border-border/60">
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleOpenCreateInstrumento(eje.id)}
                                                                        disabled={!schemeId}
                                                                        className="h-7 text-xs gap-1.5 rounded-lg border text-blue-700 border-blue-200 dark:text-blue-300 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-950/40 cursor-pointer font-medium"
                                                                    >
                                                                        <Plus className="size-3" />
                                                                        <span>+ Instrumento</span>
                                                                    </Button>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </CollapsibleContent>
                                                </Collapsible>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>
                        </TabsContent>
                    </div>

                    {/* PIE DE PÁGINA CON BOTÓN DE GUARDADO SEGÚN LA PESTAÑA */}
                    <SheetFooter className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 flex flex-row items-center justify-between gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            className="h-9 px-4 text-xs font-semibold rounded-xl border-slate-300 dark:border-slate-700"
                        >
                            Cerrar
                        </Button>

                        {activeTab === "weights" ? (
                            <Button
                                type="button"
                                onClick={handleSaveWeights}
                                disabled={!isAllValid || isSavingWeights || rootEjes.length === 0}
                                className={`!bg-gradient-to-r !from-[#19303E] !to-[#1D5969] !text-white transition-all ${isAllValid
                                    ? "!bg-emerald-600 hover:!bg-emerald-700 !text-white cursor-pointer"
                                    : "opacity-50 cursor-not-allowed !bg-slate-400 !text-white"
                                    }`}
                            >
                                <Save className="size-3.5" />
                                <span>{isSavingWeights ? "Guardando..." : "Guardar Porcentajes (100%)"}</span>
                            </Button>
                        ) : (
                            <Button
                                type="button"
                                onClick={handleSaveGeneralSetup}
                                disabled={updateSetup.isPending}
                                className="!bg-gradient-to-r !from-[#19303E] !to-[#1D5969] !text-white cursor-pointer"
                            >
                                <Save className="size-3.5" />
                                <span>{updateSetup.isPending ? "Guardando..." : "Guardar Ajustes"}</span>
                            </Button>
                        )}
                    </SheetFooter>
                </Tabs>

                {/* DIÁLOGOS MODALES DE CREACIÓN DE ELEMENTOS */}
                {schemeId && (
                    <>
                        <CreateEvaluationGroupDialog
                            open={isCreateGroupOpen}
                            onOpenChange={setIsCreateGroupOpen}
                            classId={classId}
                            schemeId={schemeId}
                            columns={columns}
                            defaultParentId={createGroupParentId}
                        />

                        <AddEvaluationActivityDialog
                            open={isCreateActivityOpen}
                            onOpenChange={setIsCreateActivityOpen}
                            classId={classId}
                            schemeId={schemeId}
                            columns={columns}
                            defaultParentId={createActivityParentId}
                        />
                    </>
                )}
            </SheetContent>
        </Sheet>
    )
}
