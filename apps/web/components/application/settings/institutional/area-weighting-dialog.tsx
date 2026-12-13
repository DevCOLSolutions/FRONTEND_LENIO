"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import { Switch } from "@workspace/ui/components/switch"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@workspace/ui/components/table"
import {
    Scale,
    BarChart3,
    ShieldCheck,
    Clock,
    Check,
    CheckCircle2,
    AlertCircle,
    AlertTriangle,
    Loader2,
    Sparkles,
    ShieldAlert,
} from "lucide-react"
import { AreaItem, AreaEvaluationRule, ConfigureAreaWeightingPayload, SubjectItem } from "@/types/curriculum"
import { useConfigureAreaWeighting } from "@/hooks/curriculum/use-curriculum"
import { cn } from "@workspace/ui/lib/utils"

interface GradeOption {
    id: string
    publicId?: string
    name: string
    shortCode?: string
    order?: number
}

interface AreaWeightingDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    area: AreaItem | null
    availableGrades: GradeOption[]
}

interface SubjectConfigState {
    weightPercentage: number
    isRequiredForAreaApproval: boolean
}

interface RuleOption {
    id: AreaEvaluationRule
    title: string
    shortName: string
    description: string
    icon: React.ElementType
}

const EVALUATION_RULES: RuleOption[] = [
    {
        id: "WeightedAverage",
        title: "Promedio Ponderado (% manual)",
        shortName: "Ponderada",
        description: "Define el peso porcentual de cada materia. La suma debe dar exactamente 100%.",
        icon: Scale,
    },
    {
        id: "SimpleAverage",
        title: "Promedio Simple (Equitativo)",
        shortName: "Promedio Simple",
        description: "Todas las materias tienen la misma relevancia y porcentaje en la nota final del área.",
        icon: BarChart3,
    },
    {
        id: "IndependentApproval",
        title: "Aprobación Independiente",
        shortName: "Aprobación Autónoma",
        description: "El estudiante debe aprobar obligatoriamente cada asignatura individualmente.",
        icon: ShieldCheck,
    },
    {
        id: "WeeklyHoursRatio",
        title: "Por Intensidad Horaria",
        shortName: "Intensidad Horaria",
        description: "El porcentaje se pondera automáticamente según las horas semanales de clase.",
        icon: Clock,
    },
]

export function AreaWeightingDialog({
    open,
    onOpenChange,
    area,
    availableGrades,
}: AreaWeightingDialogProps) {
    const configureWeightingMutation = useConfigureAreaWeighting()

    const [selectedRule, setSelectedRule] = useState<AreaEvaluationRule>("WeightedAverage")
    const [subjectsConfig, setSubjectsConfig] = useState<Record<string, SubjectConfigState>>({})

    // Inicializar el estado local cada vez que se abre el diálogo o cambia el área
    useEffect(() => {
        if (open && area) {
            setSelectedRule(area.evaluationRule || "WeightedAverage")

            const initialConfig: Record<string, SubjectConfigState> = {}
            const subjects = area.subjects || []
            const N = subjects.length

            // Si no hay pesos definidos y es WeightedAverage, inicializar con distribución equitativa
            const baseWeight = N > 0 ? Math.floor((100 / N) * 10) / 10 : 0
            const remainder = N > 0 ? Math.round((100 - baseWeight * N) * 10) / 10 : 0

            subjects.forEach((s, idx) => {
                const defaultWeight =
                    s.weightPercentage !== null && s.weightPercentage !== undefined
                        ? Number(s.weightPercentage)
                        : idx === 0
                        ? Math.round((baseWeight + remainder) * 10) / 10
                        : baseWeight

                initialConfig[s.id] = {
                    weightPercentage: defaultWeight,
                    isRequiredForAreaApproval: Boolean(s.isRequiredForAreaApproval),
                }
            })

            setSubjectsConfig(initialConfig)
        }
    }, [open, area])

    const subjects = useMemo(() => area?.subjects || [], [area?.subjects])
    const N = subjects.length

    // Helper para nombre de grado
    function getGradeName(sub: SubjectItem): string | null {
        if (sub.gradeName) return sub.gradeName
        const targetId = sub.academicGradeId || sub.gradeId
        if (!targetId || targetId === "all") return null

        const matched = availableGrades.find(
            (g) =>
                g.id === targetId ||
                g.publicId === targetId ||
                (g as any).academicGradeId === targetId ||
                g.name.toLowerCase() === targetId.toLowerCase()
        )
        return matched ? matched.name : null
    }

    // Cálculo dinámico del porcentaje efectivo según la regla activa
    const effectiveWeights = useMemo(() => {
        const res: Record<string, number> = {}
        if (N === 0) return res

        if (selectedRule === "SimpleAverage") {
            const eq = Math.round((100 / N) * 10) / 10
            subjects.forEach((s) => {
                res[s.id] = eq
            })
        } else if (selectedRule === "WeeklyHoursRatio") {
            const totalHours = subjects.reduce((sum, s) => sum + (Number(s.weeklyHours) || 1), 0)
            subjects.forEach((s) => {
                const h = Number(s.weeklyHours) || 1
                res[s.id] =
                    totalHours > 0
                        ? Math.round((h / totalHours) * 1000) / 10
                        : Math.round((100 / N) * 10) / 10
            })
        } else if (selectedRule === "IndependentApproval") {
            const eq = Math.round((100 / N) * 10) / 10
            subjects.forEach((s) => {
                res[s.id] = eq
            })
        } else {
            // WeightedAverage
            subjects.forEach((s) => {
                res[s.id] = subjectsConfig[s.id]?.weightPercentage ?? 0
            })
        }
        return res
    }, [subjects, N, selectedRule, subjectsConfig])

    // Suma actual de porcentajes ingresados manualmente
    const currentSum = useMemo(() => {
        if (selectedRule !== "WeightedAverage") return 100
        return subjects.reduce((acc, s) => {
            return acc + (subjectsConfig[s.id]?.weightPercentage || 0)
        }, 0)
    }, [subjects, subjectsConfig, selectedRule])

    // Tolerancia para sumas con decimales (ej. 33.33 x 3)
    const isExact100 = useMemo(() => {
        return Math.abs(currentSum - 100) < 0.05
    }, [currentSum])

    const isInvalidWeighted = (selectedRule === "WeightedAverage" && !isExact100) || N === 0

    // Distribuir 100% equitativamente entre las N asignaturas
    function handleDistributeEqually() {
        if (N === 0) return
        const base = Math.floor((100 / N) * 10) / 10
        const remainder = Math.round((100 - base * N) * 10) / 10

        setSubjectsConfig((prev) => {
            const next = { ...prev }
            subjects.forEach((s, idx) => {
                const extra = idx === 0 ? remainder : 0
                const finalVal = Math.round((base + extra) * 10) / 10
                next[s.id] = {
                    ...(next[s.id] || { isRequiredForAreaApproval: false }),
                    weightPercentage: finalVal,
                }
            })
            return next
        })
    }

    // Actualizar peso individual de una materia
    function handleWeightChange(subjectId: string, value: number) {
        const clamped = Math.max(0, Math.min(100, isNaN(value) ? 0 : value))
        setSubjectsConfig((prev) => ({
            ...prev,
            [subjectId]: {
                ...(prev[subjectId] || { isRequiredForAreaApproval: false }),
                weightPercentage: clamped,
            },
        }))
    }

    // Alternar si la materia es obligatoria para aprobar el área
    function handleToggleRequired(subjectId: string, checked: boolean) {
        setSubjectsConfig((prev) => ({
            ...prev,
            [subjectId]: {
                ...(prev[subjectId] || { weightPercentage: 0 }),
                isRequiredForAreaApproval: checked,
            },
        }))
    }

    // Guardar la configuración en el backend
    async function handleSave() {
        if (!area) return
        if (isInvalidWeighted) return

        const payload: ConfigureAreaWeightingPayload = {
            evaluationRule: selectedRule,
            subjects: subjects.map((s) => ({
                subjectId: s.id,
                weightPercentage:
                    selectedRule === "WeightedAverage"
                        ? (subjectsConfig[s.id]?.weightPercentage ?? null)
                        : (effectiveWeights[s.id] ?? null),
                isRequiredForAreaApproval:
                    selectedRule === "IndependentApproval"
                        ? true
                        : (subjectsConfig[s.id]?.isRequiredForAreaApproval ?? false),
            })),
        }

        try {
            await configureWeightingMutation.mutateAsync({
                areaId: area.id,
                payload,
            })
            onOpenChange(false)
        } catch {
            // Error manejado en el hook con notificación sileo
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-3xl lg:max-w-4xl max-h-[90vh] flex flex-col p-0 gap-0 rounded-lg overflow-hidden">
                {/* Cabecera del diálogo */}
                <DialogHeader className="p-5 pb-4 border-b border-border">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <Scale className="size-4 text-foreground" />
                                <DialogTitle className="text-base font-semibold text-foreground">
                                    Reglas de evaluación y ponderación
                                </DialogTitle>
                            </div>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Configura el método de cálculo de la calificación final y los requisitos de aprobación para el área <strong className="text-foreground">{area?.name}</strong>.
                            </DialogDescription>
                        </div>
                        {area && (
                            <div className="flex items-center gap-1.5 shrink-0">
                                <Badge variant="outline" className="text-xs font-mono font-normal">
                                    {area.code || "ÁREA"}
                                </Badge>
                                <Badge variant="secondary" className="text-xs font-normal">
                                    {N} {N === 1 ? "asignatura" : "asignaturas"}
                                </Badge>
                            </div>
                        )}
                    </div>
                </DialogHeader>

                {/* Contenido scrolleable */}
                <div className="p-5 overflow-y-auto space-y-5 flex-1 min-h-0 bg-background">
                    {/* 1. Selector de Reglas de Evaluación */}
                    <div className="space-y-2">
                        <Label className="text-xs font-semibold text-foreground">
                            1. Selecciona la regla de evaluación del área
                        </Label>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {EVALUATION_RULES.map((r) => {
                                const IconComponent = r.icon
                                const isSelected = selectedRule === r.id

                                return (
                                    <button
                                        key={r.id}
                                        type="button"
                                        onClick={() => setSelectedRule(r.id)}
                                        className={cn(
                                            "cursor-pointer rounded-lg border p-3 text-left transition-all flex items-start gap-3 relative",
                                            isSelected
                                                ? "border-primary bg-primary/5 shadow-xs"
                                                : "border-border hover:bg-muted/40 hover:border-border/80"
                                        )}
                                    >
                                        <div
                                            className={cn(
                                                "size-8 rounded-md flex items-center justify-center shrink-0 mt-0.5 border",
                                                isSelected
                                                    ? "bg-primary text-primary-foreground border-primary"
                                                    : "bg-muted text-muted-foreground border-border"
                                            )}
                                        >
                                            <IconComponent className="size-4" />
                                        </div>
                                        <div className="space-y-0.5 min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-1.5">
                                                <h5 className="text-xs font-semibold text-foreground truncate">
                                                    {r.title}
                                                </h5>
                                                {isSelected && (
                                                    <Check className="size-3.5 text-primary shrink-0" />
                                                )}
                                            </div>
                                            <p className="text-[11px] text-muted-foreground leading-relaxed">
                                                {r.description}
                                            </p>
                                        </div>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* 2. Tabla de Asignaturas y Ponderaciones */}
                    <div className="space-y-2.5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <Label className="text-xs font-semibold text-foreground">
                                2. Configuración y ponderación de asignaturas ({N})
                            </Label>

                            {selectedRule === "WeightedAverage" && N > 0 && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={handleDistributeEqually}
                                    className="text-xs h-7.5 gap-1.5 shrink-0"
                                >
                                    <Sparkles className="size-3 text-muted-foreground" />
                                    <span>Distribuir equitativamente</span>
                                </Button>
                            )}
                        </div>

                        {N === 0 ? (
                            <div className="py-8 text-center space-y-2 border border-dashed border-destructive/40 bg-destructive/5 rounded-lg p-5">
                                <AlertCircle className="size-5 text-destructive mx-auto" />
                                <p className="text-xs font-semibold text-destructive">
                                    Esta área curricular no tiene asignaturas asociadas
                                </p>
                                <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                                    No es posible configurar reglas de evaluación ni ponderaciones sin asignaturas. Primero debes registrar al menos una asignatura en esta área.
                                </p>
                            </div>
                        ) : (
                            <div className="rounded-lg border border-border bg-card overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="hover:bg-transparent border-b border-border bg-muted/20">
                                            <TableHead className="text-xs py-2 w-16 font-mono">Código</TableHead>
                                            <TableHead className="text-xs py-2">Asignatura</TableHead>
                                            <TableHead className="text-xs py-2">Grado</TableHead>
                                            <TableHead className="text-xs py-2 text-center w-20">Horas</TableHead>
                                            <TableHead className="text-xs py-2 w-48">
                                                {selectedRule === "WeightedAverage" ? "Peso manual (%)" : "Peso calculado"}
                                            </TableHead>
                                            <TableHead className="text-xs py-2 text-center w-36">
                                                ¿Req. aprobación?
                                            </TableHead>
                                            <TableHead className="text-xs py-2 text-right w-24">Efectivo</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {subjects.map((sub) => {
                                            const gradeName = getGradeName(sub)
                                            const config = subjectsConfig[sub.id] || {
                                                weightPercentage: 0,
                                                isRequiredForAreaApproval: false,
                                            }
                                            const effective = effectiveWeights[sub.id] ?? 0
                                            const isRequiredActive =
                                                selectedRule === "IndependentApproval" ||
                                                config.isRequiredForAreaApproval

                                            return (
                                                <TableRow
                                                    key={sub.id}
                                                    className="hover:bg-muted/30 transition-colors"
                                                >
                                                    <TableCell className="w-16 font-mono text-xs py-2.5 text-muted-foreground">
                                                        {sub.code || "—"}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5 font-medium text-foreground">
                                                        {sub.name}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5">
                                                        {gradeName ? (
                                                            <Badge
                                                                variant="secondary"
                                                                className="text-[10px] font-normal"
                                                            >
                                                                {gradeName}
                                                            </Badge>
                                                        ) : (
                                                            <Badge
                                                                variant="outline"
                                                                className="text-[10px] font-normal text-muted-foreground bg-muted/20 border-dashed"
                                                            >
                                                                Todos
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5 text-center font-mono text-muted-foreground">
                                                        {sub.weeklyHours ? `${sub.weeklyHours}h` : "—"}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5 w-48">
                                                        {selectedRule === "WeightedAverage" ? (
                                                            <div className="space-y-1.5 w-full max-w-44">
                                                                <div className="flex items-center gap-1.5">
                                                                    <Input
                                                                        type="number"
                                                                        min={0}
                                                                        max={100}
                                                                        step={0.1}
                                                                        value={config.weightPercentage}
                                                                        onChange={(e) =>
                                                                            handleWeightChange(
                                                                                sub.id,
                                                                                parseFloat(e.target.value) || 0
                                                                            )
                                                                        }
                                                                        className="w-20 px-2 font-mono"
                                                                    />
                                                                    <span className="text-xs text-muted-foreground font-mono">
                                                                        %
                                                                    </span>
                                                                </div>
                                                                <input
                                                                    type="range"
                                                                    min={0}
                                                                    max={100}
                                                                    step={0.5}
                                                                    value={config.weightPercentage}
                                                                    onChange={(e) =>
                                                                        handleWeightChange(
                                                                            sub.id,
                                                                            parseFloat(e.target.value) || 0
                                                                        )
                                                                    }
                                                                    className="w-full h-1.5 bg-muted rounded-lg appearance-none cursor-pointer accent-foreground"
                                                                />
                                                            </div>
                                                        ) : (
                                                            <Badge
                                                                variant="secondary"
                                                                className="font-mono text-[11px] font-normal py-0.5 px-2 bg-muted/60 text-muted-foreground border border-border/50"
                                                            >
                                                                {effective.toFixed(1)}% (automático)
                                                            </Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5 text-center w-36">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <Switch
                                                                checked={isRequiredActive}
                                                                disabled={selectedRule === "IndependentApproval"}
                                                                onCheckedChange={(checked) =>
                                                                    handleToggleRequired(sub.id, checked)
                                                                }
                                                            />
                                                            {isRequiredActive && (
                                                                <span title="Obligatoria para aprobar el área">
                                                                    <ShieldAlert className="size-3 text-amber-500 shrink-0" />
                                                                </span>
                                                            )}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5 text-right">
                                                        <Badge
                                                            variant="secondary"
                                                            className="text-[10px] font-mono font-semibold"
                                                        >
                                                            {effective.toFixed(1)}%
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            )
                                        })}
                                    </TableBody>
                                </Table>
                            </div>
                        )}

                        {/* Barra y Validación de Suma para WeightedAverage */}
                        {selectedRule === "WeightedAverage" && N > 0 && (
                            <div className="rounded-lg border border-border p-3.5 bg-card space-y-2">
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-muted-foreground font-medium flex items-center gap-1.5">
                                        <span>Total acumulado de ponderaciones:</span>
                                        <strong
                                            className={cn(
                                                "font-mono text-sm font-semibold",
                                                isExact100
                                                    ? "text-foreground"
                                                    : currentSum > 100
                                                    ? "text-destructive"
                                                    : "text-amber-600 dark:text-amber-400"
                                            )}
                                        >
                                            {currentSum.toFixed(1)}%
                                        </strong>
                                        <span className="text-muted-foreground">/ 100%</span>
                                    </span>

                                    {isExact100 ? (
                                        <Badge
                                            variant="secondary"
                                            className="text-[10px] font-normal gap-1 border-border"
                                        >
                                            <CheckCircle2 className="size-3 text-foreground" />
                                            <span>Suma exacta (100%)</span>
                                        </Badge>
                                    ) : currentSum < 100 ? (
                                        <Badge
                                            variant="outline"
                                            className="text-[10px] font-normal gap-1 border-amber-500/40 text-amber-600 dark:text-amber-400 bg-amber-500/5"
                                        >
                                            <AlertCircle className="size-3" />
                                            <span>Faltan {(100 - currentSum).toFixed(1)}%</span>
                                        </Badge>
                                    ) : (
                                        <Badge
                                            variant="outline"
                                            className="text-[10px] font-normal gap-1 border-destructive/40 text-destructive bg-destructive/5"
                                        >
                                            <AlertTriangle className="size-3" />
                                            <span>Excede por {(currentSum - 100).toFixed(1)}%</span>
                                        </Badge>
                                    )}
                                </div>

                                {/* Barra visual de progreso */}
                                <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                    <div
                                        className={cn(
                                            "h-full transition-all duration-300 rounded-full",
                                            isExact100
                                                ? "bg-primary"
                                                : currentSum > 100
                                                ? "bg-destructive"
                                                : "bg-amber-500"
                                        )}
                                        style={{ width: `${Math.min(currentSum, 100)}%` }}
                                    />
                                </div>

                                {!isExact100 && (
                                    <div className="space-y-1">
                                        <p className="text-[11px] font-medium text-destructive flex items-center gap-1.5">
                                            <AlertCircle className="size-3.5 shrink-0" />
                                            <span>
                                                La suma actual es de <strong>{currentSum.toFixed(1)}%</strong>. Debe ser exactamente 100% para continuar.
                                            </span>
                                        </p>
                                        <p className="text-[11px] text-muted-foreground">
                                            Puedes usar el botón <em>&quot;Distribuir equitativamente&quot;</em> o ajustar los porcentajes manualmente con los controles deslizantes.
                                        </p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Pie del diálogo */}
                <DialogFooter className="px-5 py-3 border-t border-border bg-muted/20 flex flex-row items-center justify-between">
                    <div className="text-xs text-muted-foreground hidden sm:block">
                        Regla activa:{" "}
                        <strong className="text-foreground">
                            {EVALUATION_RULES.find((r) => r.id === selectedRule)?.shortName}
                        </strong>
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            className="text-xs"
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isInvalidWeighted || configureWeightingMutation.isPending}
                            onClick={handleSave}
                            className="text-xs gap-1.5"
                        >
                            {configureWeightingMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin" />
                            )}
                            <span>Guardar configuración</span>
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
