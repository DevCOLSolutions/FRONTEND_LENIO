"use client"

import React, { useState, useEffect, useMemo } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Textarea } from "@workspace/ui/components/textarea"
import { Label } from "@workspace/ui/components/label"
import { Badge } from "@workspace/ui/components/badge"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { GradebookColumn, SiblingWeightAdjustmentDto, BulkEvaluationNodeItem } from "@/types/gradebook"
import { useBulkCreateEvaluationNodes, useCreateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { sileo } from "sileo"
import { lenioPalette } from "@/lib/palette"
import { cn } from "@workspace/ui/lib/utils"

const getPaletteColor = (index: number) => lenioPalette[index % lenioPalette.length]?.hex || "#3E8B76"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import {
    Layers,
    Sparkles,
    AlertCircle,
    CheckCircle2,
    AlertTriangle,
    GitFork,
    FolderTree,
    Plus,
    Trash2,
    Equal,
    Check,
    ChevronDown,
    Palette,
    Copy,
    CheckSquare,
    FileText,
} from "lucide-react"
import { formatPercent } from "../gradebook-calculations"

interface CreateEvaluationGroupDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    columns: GradebookColumn[]
    defaultParentId?: string | null
}

interface NewGroupItem {
    id: string // Identificador temporal en cliente
    name: string
    weightPercentage: number
    description?: string
    color?: string
}

interface ExistingSiblingDraft {
    id: string
    name: string
    originalWeight: number
    weightPercentage: number
}

export function CreateEvaluationGroupDialog({
    open,
    onOpenChange,
    classId,
    schemeId,
    columns,
    defaultParentId = null,
}: CreateEvaluationGroupDialogProps) {
    const bulkCreateNodes = useBulkCreateEvaluationNodes(classId)
    const createNode = useCreateEvaluationNode(classId)

    const [isSubGroup, setIsSubGroup] = useState<boolean>(Boolean(defaultParentId))
    const [selectedParentId, setSelectedParentId] = useState<string>(defaultParentId || "")
    const [serverError, setServerError] = useState<string | null>(null)
    const [isSaving, setIsSaving] = useState(false)

    const isSyntheticId = (id?: string | null) => {
        if (!id) return true
        return id === "orphan-group" || id.startsWith("summary_") || id.startsWith("empty_") || id.startsWith("col_")
    }

    const resolveNodeId = (c: GradebookColumn) => {
        if (c.publicId && !isSyntheticId(c.publicId)) return c.publicId
        if (c.nodeId && !isSyntheticId(c.nodeId)) return c.nodeId
        if (c.evaluationNodeId && !isSyntheticId(c.evaluationNodeId)) return c.evaluationNodeId
        return c.id
    }

    const isRealGroup = (c: GradebookColumn) => {
        if (!c || c.type !== "Group") return false
        const resolved = resolveNodeId(c)
        return !isSyntheticId(resolved)
    }

    // En la jerarquía estricta Eje -> Instrumento -> Actividad:
    // Los instrumentos solo pueden crearse dentro de Ejes de Evaluación Principales (grupos raíz)
    const availableParentGroups = useMemo(() => {
        const allGroups = columns.filter(isRealGroup)
        const rootGroups = allGroups.filter(
            (g) => !g.parentId || isSyntheticId(g.parentId) || g.parentId === "root-general"
        )
        return rootGroups.map((g) => {
            const realId = resolveNodeId(g)
            return {
                ...g,
                id: realId,
                pathLabel: g.name,
            }
        })
    }, [columns])

    // Determinar el parentId efectivo
    const effectiveParentId = useMemo(() => {
        if (!isSubGroup) return null
        const target = selectedParentId || defaultParentId || (availableParentGroups[0]?.id ?? null)
        return target && !isSyntheticId(target) ? target : null
    }, [isSubGroup, selectedParentId, defaultParentId, availableParentGroups])

    const effectiveParentGroup = useMemo(() => {
        if (!effectiveParentId) return null
        return availableParentGroups.find((g) => g.id === effectiveParentId) || null
    }, [effectiveParentId, availableParentGroups])

    // Ejes de evaluación candidatos de los cuales copiar instrumentos y actividades
    const candidateSourceAxes = useMemo(() => {
        if (!isSubGroup) return []
        return availableParentGroups
            .filter((g) => g.id !== effectiveParentId)
            .map((axis) => {
                const axisInstruments = columns.filter(
                    (c) => isRealGroup(c) && (c.parentId === axis.id || c.parentNodeId === axis.id)
                )
                const axisDirectActivities = columns.filter(
                    (c) => c.type === "Leaf" && (c.parentId === axis.id || c.parentNodeId === axis.id)
                )
                const totalActivities = axisInstruments.reduce((count, inst) => {
                    const acts = columns.filter(
                        (c) => c.type === "Leaf" && (c.parentId === inst.id || c.parentNodeId === inst.id)
                    )
                    return count + acts.length
                }, axisDirectActivities.length)

                return {
                    ...axis,
                    instruments: axisInstruments,
                    directActivities: axisDirectActivities,
                    instrumentsCount: axisInstruments.length,
                    activitiesCount: totalActivities,
                }
            })
            .filter((axis) => axis.instrumentsCount > 0 || axis.activitiesCount > 0)
    }, [isSubGroup, availableParentGroups, effectiveParentId, columns])

    const [creationMode, setCreationMode] = useState<"manual" | "copy">("manual")
    const [selectedSourceAxisId, setSelectedSourceAxisId] = useState<string>("")
    const [copyActivities, setCopyActivities] = useState<boolean>(true)

    const selectedSourceAxis = useMemo(() => {
        return candidateSourceAxes.find((a) => a.id === selectedSourceAxisId) || null
    }, [candidateSourceAxes, selectedSourceAxisId])

    useEffect(() => {
        if (candidateSourceAxes.length > 0) {
            if (!candidateSourceAxes.some((a) => a.id === selectedSourceAxisId)) {
                setSelectedSourceAxisId(candidateSourceAxes[0]!.id)
            }
        } else {
            setSelectedSourceAxisId("")
            if (creationMode === "copy") {
                setCreationMode("manual")
            }
        }
    }, [candidateSourceAxes, selectedSourceAxisId, creationMode])

    const getSiblings = (parentId: string | null) => {
        return columns.filter((c) => {
            if (!isRealGroup(c)) return false
            const parent = c.parentNodeId || c.parentId || null
            const normParent = parent && !isSyntheticId(parent) ? parent : null
            return normParent === parentId
        })
    }

    // Hermanos ya existentes en la BD bajo el mismo nivel jerárquico
    const existingSiblings = useMemo(() => {
        return getSiblings(effectiveParentId)
    }, [columns, effectiveParentId])

    // Borrador de pesos para hermanos existentes
    const [existingDrafts, setExistingDrafts] = useState<ExistingSiblingDraft[]>([])

    // Lista de nuevos componentes a crear
    const [newGroups, setNewGroups] = useState<NewGroupItem[]>([
        { id: `new_${Date.now()}_1`, name: "", weightPercentage: 100 },
    ])
    const [expandedDescriptionId, setExpandedDescriptionId] = useState<string | null>(null)
    const [isExistingExpanded, setIsExistingExpanded] = useState<boolean>(false)

    // Inicializar estado al abrir el diálogo o cambiar el contenedor
    useEffect(() => {
        if (open) {
            const initialIsSub = Boolean(defaultParentId && !isSyntheticId(defaultParentId))
            setIsSubGroup(initialIsSub)
            const initialParent = defaultParentId && !isSyntheticId(defaultParentId) ? defaultParentId : availableParentGroups[0]?.id ?? ""
            setSelectedParentId(initialParent)
            setServerError(null)
            setIsSaving(false)
            setIsExistingExpanded(false)
            setCreationMode("manual")
            setCopyActivities(true)

            const targetParent = initialIsSub ? initialParent : null
            const siblings = getSiblings(targetParent)

            const totalCount = siblings.length + 1
            const basePct = Number((100 / totalCount).toFixed(1))

            const existingMapped: ExistingSiblingDraft[] = siblings.map((s) => {
                const currPct = s.localWeightPercentage ?? (s.weightBps ? s.weightBps / 100 : basePct)
                return {
                    id: resolveNodeId(s),
                    name: s.name,
                    originalWeight: currPct,
                    weightPercentage: basePct,
                }
            })

            setExistingDrafts(existingMapped)
            const remainingForNew = Number((100 - basePct * siblings.length).toFixed(1))
            const initialId = `new_${Date.now()}_1`
            setNewGroups([
                {
                    id: initialId,
                    name: "",
                    weightPercentage: Math.max(1, remainingForNew),
                    color: getPaletteColor(siblings.length),
                },
            ])
            setExpandedDescriptionId(initialId)
        }
    }, [open, defaultParentId, availableParentGroups])

    // Actualizar hermanos cuando cambia el parentId efectivo
    const handleParentChange = (newParentId: string) => {
        setSelectedParentId(newParentId)
        const targetParent = newParentId && !isSyntheticId(newParentId) ? newParentId : null
        const siblings = getSiblings(targetParent)
        const totalCount = siblings.length + newGroups.length
        const basePct = Number((100 / Math.max(1, totalCount)).toFixed(1))

        setExistingDrafts(
            siblings.map((s) => ({
                id: resolveNodeId(s),
                name: s.name,
                originalWeight: s.localWeightPercentage ?? (s.weightBps ? s.weightBps / 100 : basePct),
                weightPercentage: basePct,
            }))
        )

        setNewGroups((prev) =>
            prev.map((g) => ({
                ...g,
                weightPercentage: basePct,
            }))
        )
    }

    // Manejar cambio de tipo raíz / subcomponente
    const handleToggleSubGroup = (isSub: boolean) => {
        setIsSubGroup(isSub)
        const parentId = isSub ? (selectedParentId || availableParentGroups[0]?.id || null) : null
        const targetParent = parentId && !isSyntheticId(parentId) ? parentId : null
        const siblings = getSiblings(targetParent)
        const totalCount = siblings.length + newGroups.length
        const basePct = Number((100 / Math.max(1, totalCount)).toFixed(1))

        setExistingDrafts(
            siblings.map((s) => ({
                id: resolveNodeId(s),
                name: s.name,
                originalWeight: s.localWeightPercentage ?? (s.weightBps ? s.weightBps / 100 : basePct),
                weightPercentage: basePct,
            }))
        )

        setNewGroups((prev) =>
            prev.map((g) => ({
                ...g,
                weightPercentage: basePct,
            }))
        )
    }

    // Agregar otra fila de nuevo componente
    const handleAddNewGroupRow = () => {
        const totalItems = existingDrafts.length + newGroups.length + 1
        const basePct = Math.floor(100 / totalItems)
        const remainder = 100 - basePct * totalItems
        const newId = `new_${Date.now()}_${newGroups.length + 1}`

        // Rebalancear equitativamente
        setExistingDrafts((prev) =>
            prev.map((item) => ({ ...item, weightPercentage: basePct }))
        )

        const colorIdx = (existingDrafts.length + newGroups.length) % lenioPalette.length
        setNewGroups((prev) => {
            const next = prev.map((item) => ({ ...item, weightPercentage: basePct }))
            next.push({
                id: newId,
                name: "",
                weightPercentage: basePct + remainder,
                color: getPaletteColor(colorIdx),
            })
            return next
        })

        // Al crear uno, se encoge el anterior y se expande el nuevo
        setExpandedDescriptionId(newId)
    }

    // Eliminar fila de nuevo componente
    const handleRemoveNewGroupRow = (id: string) => {
        if (newGroups.length <= 1 && existingDrafts.length === 0) return
        const filtered = newGroups.filter((g) => g.id !== id)
        setNewGroups(filtered)

        if (expandedDescriptionId === id) {
            setExpandedDescriptionId(filtered[filtered.length - 1]?.id ?? null)
        }

        // Distribuir equitativamente entre los que quedan
        const totalRemaining = existingDrafts.length + filtered.length
        if (totalRemaining > 0) {
            const basePct = Math.floor(100 / totalRemaining)
            const remainder = 100 - basePct * totalRemaining

            setExistingDrafts((prev) =>
                prev.map((item) => ({ ...item, weightPercentage: basePct }))
            )
            setNewGroups(
                filtered.map((item, idx) => ({
                    ...item,
                    weightPercentage: idx === filtered.length - 1 && existingDrafts.length === 0 ? basePct + remainder : basePct,
                }))
            )
        }
    }

    // Actualizar nombre de nuevo componente
    const handleUpdateNewGroupName = (id: string, val: string) => {
        setNewGroups((prev) =>
            prev.map((g) => (g.id === id ? { ...g, name: val } : g))
        )
    }

    // Actualizar descripción de nuevo componente
    const handleUpdateNewGroupDescription = (id: string, val: string) => {
        setNewGroups((prev) =>
            prev.map((g) => (g.id === id ? { ...g, description: val } : g))
        )
    }

    // Actualizar color de nuevo componente
    const handleUpdateNewGroupColor = (id: string, hex: string) => {
        setNewGroups((prev) =>
            prev.map((g) => (g.id === id ? { ...g, color: hex } : g))
        )
    }

    // Actualizar porcentaje de nuevo componente
    const handleUpdateNewGroupWeight = (id: string, val: number) => {
        setNewGroups((prev) =>
            prev.map((g) => (g.id === id ? { ...g, weightPercentage: val } : g))
        )
    }

    // Actualizar porcentaje de hermano existente
    const handleUpdateExistingWeight = (id: string, val: number) => {
        setExistingDrafts((prev) =>
            prev.map((s) => (s.id === id ? { ...s, weightPercentage: val } : s))
        )
    }

    // Distribuir equitativamente el 100% entre todos (existentes y nuevos)
    const handleDistributeEqually = () => {
        const totalCount = existingDrafts.length + newGroups.length
        if (totalCount === 0) return

        const basePct = Math.floor(100 / totalCount)
        const remainder = Number((100 - basePct * totalCount).toFixed(2))

        setExistingDrafts((prev) =>
            prev.map((item) => ({ ...item, weightPercentage: basePct }))
        )

        setNewGroups((prev) =>
            prev.map((item, idx) => ({
                ...item,
                weightPercentage: idx === prev.length - 1 ? basePct + remainder : basePct,
            }))
        )

        sileo.info({
            title: "Distribución equitativa",
            description: `Se distribuyó el 100% en partes iguales entre los elementos.`,
            fill: "#000000",
            styles: {
                title: "text-white!",
                description: "text-white/75!",
            },
        })
    }

    // Cálculo dinámico de la suma total
    const totalWeightsSum = useMemo(() => {
        const existingSum = existingDrafts.reduce((acc, curr) => acc + (Number(curr.weightPercentage) || 0), 0)
        const newSum = newGroups.reduce((acc, curr) => acc + (Number(curr.weightPercentage) || 0), 0)
        return Number((existingSum + newSum).toFixed(2))
    }, [existingDrafts, newGroups])

    const isSum100 = Math.abs(totalWeightsSum - 100) < 0.1
    const isSumOver = totalWeightsSum > 100.05
    const isSumUnder = totalWeightsSum < 99.95

    const allNewNamesValid = newGroups.every((g) => g.name.trim().length > 0)

    // Guardado masivo y atómico en el Backend
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setServerError(null)

        if (!allNewNamesValid) {
            const msg = "Por favor ingresa un nombre para cada uno de los nuevos elementos."
            setServerError(msg)
            sileo.error({
                title: "Nombres requeridos", description: msg, fill: "#000000", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        if (!isSum100) {
            const msg = `La suma de todos los elementos debe ser exactamente 100.0%. Actualmente suma ${totalWeightsSum}%.`
            setServerError(msg)
            sileo.error({
                title: "Suma inválida", description: msg, fill: "#000000", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            return
        }

        setIsSaving(true)
        try {
            const validExistingDrafts = existingDrafts.filter(
                (d) => d.id && !isSyntheticId(d.id)
            )
            const hasRealExisting = validExistingDrafts.length > 0

            const siblingAdjustments = hasRealExisting
                ? validExistingDrafts.map((existing) => ({
                    nodeId: existing.id,
                    weightBps: Math.round(existing.weightPercentage * 100),
                    newWeightBps: Math.round(existing.weightPercentage * 100),
                }))
                : null

            const nodesToCreate: BulkEvaluationNodeItem[] = newGroups.map((group, idx) => {
                const effectiveColor = group.color || getPaletteColor(idx)
                return {
                    name: group.name.trim(),
                    description: group.description?.trim() || null,
                    weightBps: Math.round(group.weightPercentage * 100),
                    nodeType: 1,
                    orderIndex: (hasRealExisting ? validExistingDrafts.length : 0) + idx,
                    color: effectiveColor,
                    colorHex: effectiveColor,
                }
            })

            await bulkCreateNodes.mutateAsync({
                schemeId,
                payload: {
                    parentNodeId: effectiveParentId || null,
                    replaceExisting: !hasRealExisting,
                    nodes: nodesToCreate,
                    siblingWeightAdjustments: siblingAdjustments && siblingAdjustments.length > 0 ? siblingAdjustments : null,
                },
            })

            sileo.success({
                title: newGroups.length > 1 ? (isSubGroup ? "Instrumentos creados" : "Ejes de evaluación creados") : (isSubGroup ? "Instrumento creado" : "Eje de evaluación creado"),
                description: `Se registraron ${newGroups.length} elemento(s) atómicamente con distribución exacta al 100%.`,
                fill: "#000000", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[CreateEvaluationGroupDialog Error]", err)
            const exactErrorMsg = err?.detail || err?.data?.detail || err?.message || "No se pudieron guardar los elementos."
            setServerError(exactErrorMsg)
            sileo.error({
                title: "Error al guardar", description: exactErrorMsg, fill: "#000000", styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } finally {
            setIsSaving(false)
        }
    }

    const handleCopyFromAxis = async () => {
        if (!selectedSourceAxisId || !selectedSourceAxis) {
            sileo.error({
                title: "Eje no seleccionado",
                description: "Por favor selecciona el eje de evaluación del cual deseas copiar.",
                fill: "#000000",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
            return
        }

        setIsSaving(true)
        setServerError(null)

        try {
            const sourceInsts = selectedSourceAxis.instruments
            const validExistingDrafts = existingDrafts.filter((d) => d.id && !isSyntheticId(d.id))
            const hasRealExisting = validExistingDrafts.length > 0

            let instWeights: number[] = []
            let siblingAdjustments: SiblingWeightAdjustmentDto[] | null = null

            if (sourceInsts.length > 0) {
                if (hasRealExisting) {
                    const totalCount = validExistingDrafts.length + sourceInsts.length
                    const basePct = Math.floor(100 / totalCount)
                    const remainder = 100 - basePct * totalCount

                    siblingAdjustments = validExistingDrafts.map((existing) => ({
                        nodeId: existing.id,
                        weightBps: Math.round(basePct * 100),
                        newWeightBps: Math.round(basePct * 100),
                    }))

                    instWeights = sourceInsts.map((_, idx) =>
                        idx === sourceInsts.length - 1 ? basePct + remainder : basePct
                    )
                } else {
                    const totalSourceWeight = sourceInsts.reduce(
                        (sum, inst) => sum + (inst.localWeightPercentage ?? (inst.weightBps ? inst.weightBps / 100 : 0)),
                        0
                    )
                    if (totalSourceWeight > 0 && Math.abs(totalSourceWeight - 100) < 0.1) {
                        instWeights = sourceInsts.map((inst) =>
                            inst.localWeightPercentage ?? (inst.weightBps ? inst.weightBps / 100 : Math.round(100 / sourceInsts.length))
                        )
                    } else {
                        const basePct = Math.floor(100 / Math.max(1, sourceInsts.length))
                        const remainder = 100 - basePct * sourceInsts.length
                        instWeights = sourceInsts.map((_, idx) =>
                            idx === sourceInsts.length - 1 ? basePct + remainder : basePct
                        )
                    }
                }
            }

            const nodesToCreate: BulkEvaluationNodeItem[] = sourceInsts.map((inst, idx) => {
                const effectiveColor = inst.colorHex || inst.color || getPaletteColor(validExistingDrafts.length + idx)
                const instWeight = instWeights[idx] ?? (100 / Math.max(1, sourceInsts.length))

                const instActivities = columns.filter(
                    (c) => c.type === "Leaf" && (c.parentId === inst.id || c.parentNodeId === inst.id)
                )

                const childrenNodes: BulkEvaluationNodeItem[] = copyActivities
                    ? instActivities.map((act, aIdx) => {
                        const actWeight = act.localWeightPercentage ?? (act.weightBps ? act.weightBps / 100 : Math.round(100 / Math.max(1, instActivities.length)))
                        return {
                            name: act.name,
                            weightBps: Math.round(actWeight * 100),
                            nodeType: 2,
                            orderIndex: aIdx,
                            description: act.description || null,
                            dueDate: act.dueDate || null,
                            color: act.colorHex || act.color || effectiveColor,
                            colorHex: act.colorHex || act.color || effectiveColor,
                        }
                    })
                    : []

                return {
                    name: inst.name,
                    weightBps: Math.round(instWeight * 100),
                    nodeType: 1,
                    orderIndex: (hasRealExisting ? validExistingDrafts.length : 0) + idx,
                    color: effectiveColor,
                    colorHex: effectiveColor,
                    description: inst.description || null,
                    children: childrenNodes.length > 0 ? childrenNodes : undefined,
                }
            })

            // Si el eje origen también tiene actividades directas y está activo copyActivities:
            if (copyActivities && selectedSourceAxis.directActivities.length > 0) {
                selectedSourceAxis.directActivities.forEach((act, aIdx) => {
                    const actWeight = act.localWeightPercentage ?? (act.weightBps ? act.weightBps / 100 : 100)
                    nodesToCreate.push({
                        name: act.name,
                        weightBps: Math.round(actWeight * 100),
                        nodeType: 2,
                        orderIndex: nodesToCreate.length + aIdx,
                        description: act.description || null,
                        dueDate: act.dueDate || null,
                        color: act.colorHex || act.color || undefined,
                        colorHex: act.colorHex || act.color || undefined,
                    })
                })
            }

            if (nodesToCreate.length === 0) {
                sileo.error({
                    title: "Nada que copiar",
                    description: "El eje seleccionado no contiene instrumentos ni actividades para duplicar.",
                    fill: "#000000",
                    styles: { title: "text-white!", description: "text-white/75!" },
                })
                return
            }

            await bulkCreateNodes.mutateAsync({
                schemeId,
                payload: {
                    parentNodeId: effectiveParentId || null,
                    replaceExisting: false,
                    nodes: nodesToCreate,
                    siblingWeightAdjustments: siblingAdjustments && siblingAdjustments.length > 0 ? siblingAdjustments : null,
                },
            })

            sileo.success({
                title: "Instrumentos y actividades duplicados",
                description: `Se duplicaron exitosamente ${sourceInsts.length} instrumento(s)${copyActivities ? " con todas sus actividades" : ""} desde ${selectedSourceAxis.name}.`,
                fill: "#000000",
                styles: { title: "text-white!", description: "text-white/75!" },
            })

            onOpenChange(false)
        } catch (err: any) {
            console.error("[CopyFromAxis Error]", err)
            const exactErrorMsg = err?.detail || err?.data?.detail || err?.message || "No se pudieron duplicar los instrumentos."
            setServerError(exactErrorMsg)
            sileo.error({
                title: "Error al duplicar",
                description: exactErrorMsg,
                fill: "#000000",
                styles: { title: "text-white!", description: "text-white/75!" },
            })
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-lg">
                        {creationMode === "copy"
                            ? "Copiar Instrumentos de Evaluación"
                            : isSubGroup
                                ? "Crear Instrumentos de Evaluación"
                                : "Crear Ejes de Evaluación"}
                    </DialogTitle>
                    <DialogDescription>
                        {creationMode === "copy"
                            ? "Duplica rápidamente los instrumentos y actividades existentes de otro eje hacia este eje."
                            : isSubGroup
                                ? "Define los instrumentos de evaluación y ajusta los porcentajes de todos los elementos para garantizar la suma del 100%."
                                : "Define los ejes de evaluación y ajusta los porcentajes de todos los elementos relacionados para garantizar la suma del 100%."}
                    </DialogDescription>
                </DialogHeader>

                {/* Switch Segmentado: Manual vs Copiar de otro eje */}
                {isSubGroup && (
                    <div className="flex items-center p-1 bg-muted/70 rounded-lg w-full mt-1 mb-2 border border-border/50">
                        <button
                            type="button"
                            onClick={() => {
                                setCreationMode("manual")
                                setServerError(null)
                            }}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer",
                                creationMode === "manual"
                                    ? "bg-background text-foreground shadow-xs"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Plus className="size-3.5" />
                            <span>Crear manualmente</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setCreationMode("copy")
                                setServerError(null)
                            }}
                            className={cn(
                                "flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-medium rounded-md transition-all cursor-pointer",
                                creationMode === "copy"
                                    ? "bg-background text-foreground shadow-xs"
                                    : "text-muted-foreground hover:text-foreground"
                            )}
                        >
                            <Copy className="size-3.5" />
                            <span>Copiar de otro eje de evaluación</span>
                        </button>
                    </div>
                )}

                {/* VISTA 1: COPIAR DE OTRO EJE DE EVALUACIÓN */}
                {creationMode === "copy" ? (
                    <div className="space-y-3">
                        {/* Alerta de Error del Servidor */}
                        {serverError && (
                            <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg flex items-start gap-2.5 text-xs text-destructive animate-in fade-in">
                                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                                <div className="flex-1 leading-relaxed">
                                    <span className="font-semibold block mb-0.5">Error:</span>
                                    {serverError}
                                </div>
                            </div>
                        )}

                        {/* Selector de Eje Destino */}
                        {availableParentGroups.length > 1 && (
                            <div className="space-y-1.5">
                                <Label className="text-xs flex items-center gap-1.5">
                                    <FolderTree className="size-3.5 text-primary" />
                                    <span>Eje de Evaluación Destino</span>
                                </Label>
                                <Select value={selectedParentId} onValueChange={handleParentChange}>
                                    <SelectTrigger className="rounded-lg">
                                        <SelectValue placeholder="Seleccionar eje destino..." />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl max-h-56">
                                        {availableParentGroups.map((grp) => (
                                            <SelectItem key={grp.id} value={grp.id} className="text-xs">
                                                {grp.pathLabel} ({formatPercent(grp.localWeightPercentage)})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {candidateSourceAxes.length === 0 ? (
                            <div className="p-6 text-center rounded-lg border border-dashed border-border bg-muted/10 space-y-2">
                                <FolderTree className="size-8 text-muted-foreground/50 mx-auto" />
                                <p className="text-xs font-medium text-foreground">No hay otros ejes con instrumentos para copiar</p>
                                <p className="text-[11px] text-muted-foreground max-w-sm mx-auto">
                                    Para utilizar esta opción, primero debes tener configurados instrumentos en al menos otro eje de evaluación.
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => setCreationMode("manual")}
                                    className="text-xs h-7 mt-1 cursor-pointer"
                                >
                                    Crear manualmente
                                </Button>
                            </div>
                        ) : (
                            <>
                                {/* Selector de Eje Origen */}
                                <div className="space-y-1.5">
                                    <Label className="text-xs flex items-center gap-1.5">
                                        <Copy className="size-3.5 text-primary" />
                                        <span>Copiar desde el eje <span className="text-destructive">*</span></span>
                                    </Label>
                                    <Select value={selectedSourceAxisId} onValueChange={setSelectedSourceAxisId}>
                                        <SelectTrigger className="rounded-lg">
                                            <SelectValue placeholder="Seleccionar eje de origen..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl max-h-56">
                                            {candidateSourceAxes.map((axis) => (
                                                <SelectItem key={axis.id} value={axis.id} className="text-xs">
                                                    {axis.pathLabel} ({axis.instrumentsCount} {axis.instrumentsCount === 1 ? "instrumento" : "instrumentos"}, {axis.activitiesCount} {axis.activitiesCount === 1 ? "actividad" : "actividades"})
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Opción de Duplicar Actividades */}
                                <div className="flex items-center justify-between p-2.5 bg-muted/30 rounded-lg border border-border">
                                    <div className="flex items-center gap-2">
                                        <input
                                            id="copy-activities-toggle"
                                            type="checkbox"
                                            checked={copyActivities}
                                            onChange={(e) => setCopyActivities(e.target.checked)}
                                            className="size-4 rounded border-border text-primary focus:ring-primary/20 accent-primary cursor-pointer"
                                        />
                                        <label htmlFor="copy-activities-toggle" className="text-xs text-foreground font-medium cursor-pointer select-none">
                                            Duplicar también todas las actividades
                                        </label>
                                    </div>
                                    {selectedSourceAxis && (
                                        <Badge variant="outline" className="text-[10px] font-normal text-muted-foreground">
                                            {selectedSourceAxis.activitiesCount} {selectedSourceAxis.activitiesCount === 1 ? "actividad" : "actividades"}
                                        </Badge>
                                    )}
                                </div>

                                {/* Vista previa de los instrumentos y actividades a duplicar */}
                                {selectedSourceAxis && (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-xs text-muted-foreground font-medium">
                                            <span className="flex items-center gap-1.5">
                                                <Layers className="size-3.5 text-primary" />
                                                <span>Vista previa a duplicar ({selectedSourceAxis.instruments.length} instrumentos)</span>
                                            </span>
                                            {existingDrafts.length > 0 && (
                                                <span className="text-[11px] text-amber-600 dark:text-amber-400">
                                                    Se rebalanceará con {existingDrafts.length} instrumento(s) existente(s)
                                                </span>
                                            )}
                                        </div>

                                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                                            {selectedSourceAxis.instruments.map((inst) => {
                                                const instActivities = columns.filter(
                                                    (c) => c.type === "Leaf" && (c.parentId === inst.id || c.parentNodeId === inst.id)
                                                )
                                                const instColor = inst.colorHex || inst.color || "#3E8B76"
                                                const weight = inst.localWeightPercentage ?? (inst.weightBps ? inst.weightBps / 100 : 0)

                                                return (
                                                    <div key={inst.id} className="p-2.5 bg-background rounded-lg border border-border space-y-1.5">
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-2 min-w-0">
                                                                <div className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: instColor }} />
                                                                <span className="text-xs font-semibold text-foreground truncate">{inst.name}</span>
                                                            </div>
                                                            <Badge variant="secondary" className="text-[10px] shrink-0">
                                                                {weight}%
                                                            </Badge>
                                                        </div>

                                                        {copyActivities && instActivities.length > 0 && (
                                                            <div className="ml-3 pl-2.5 border-l-2 border-border/80 space-y-1 pt-1">
                                                                {instActivities.map((act) => (
                                                                    <div key={act.id} className="flex items-center justify-between text-[11px] text-muted-foreground">
                                                                        <div className="flex items-center gap-1.5 truncate">
                                                                            <CheckSquare className="size-3 text-muted-foreground/60 shrink-0" />
                                                                            <span className="truncate">{act.name}</span>
                                                                        </div>
                                                                        {act.localWeightPercentage ? (
                                                                            <span className="text-[10px] text-muted-foreground/70 shrink-0">{formatPercent(act.localWeightPercentage)}</span>
                                                                        ) : null}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                )
                                            })}

                                            {copyActivities && selectedSourceAxis.directActivities.length > 0 && (
                                                <div className="p-2.5 bg-background rounded-lg border border-border space-y-1.5">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-xs font-semibold text-foreground">Actividades directas</span>
                                                        <Badge variant="secondary" className="text-[10px]">
                                                            {selectedSourceAxis.directActivities.length}
                                                        </Badge>
                                                    </div>
                                                    <div className="ml-3 pl-2.5 border-l-2 border-border/80 space-y-1 pt-1">
                                                        {selectedSourceAxis.directActivities.map((act) => (
                                                            <div key={act.id} className="flex items-center justify-between text-[11px] text-muted-foreground">
                                                                <div className="flex items-center gap-1.5 truncate">
                                                                    <CheckSquare className="size-3 text-muted-foreground/60 shrink-0" />
                                                                    <span className="truncate">{act.name}</span>
                                                                </div>
                                                                {act.localWeightPercentage ? (
                                                                    <span className="text-[10px] text-muted-foreground/70 shrink-0">{formatPercent(act.localWeightPercentage)}</span>
                                                                ) : null}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Footer para modo Copiar */}
                                <DialogFooter className="gap-2 pt-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onOpenChange(false)}
                                        disabled={isSaving}
                                        className="text-xs rounded-lg cursor-pointer"
                                    >
                                        Cancelar
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        onClick={handleCopyFromAxis}
                                        disabled={isSaving || !selectedSourceAxis}
                                        className="text-xs rounded-lg gap-1.5 cursor-pointer shadow-xs"
                                    >
                                        {isSaving ? (
                                            <>
                                                <div className="size-3.5 border-2 border-background border-t-transparent rounded-full animate-spin" />
                                                <span>Duplicando...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="size-3.5" />
                                                <span>Duplicar en este eje</span>
                                            </>
                                        )}
                                    </Button>
                                </DialogFooter>
                            </>
                        )}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="">
                        {/* Alerta de Error del Servidor */}
                        {serverError && (
                            <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-2xl flex items-start gap-2.5 text-xs text-red-700 dark:text-red-300 animate-in fade-in">
                                <AlertCircle className="size-4 text-red-500 shrink-0 mt-0.5" />
                                <div className="flex-1 whitespace-pre-wrap leading-relaxed">
                                    <span className="font-bold block text-red-800 dark:text-red-200 mb-0.5">
                                        Error del Servidor:
                                    </span>
                                    {serverError}
                                </div>
                            </div>
                        )}


                        {/* Selector de Grupo Padre si es Subgrupo */}
                        {isSubGroup && availableParentGroups.length > 0 && (
                            <div className="animate-in fade-in mb-3">
                                <Label className="text-xs  flex items-center gap-1.5 mb-2">
                                    <FolderTree className="size-3.5 text-[#19303E] dark:text-emerald-400" />
                                    <span>Eje de Evaluación<span className="text-red-500">*</span></span>
                                </Label>
                                <Select value={selectedParentId} onValueChange={handleParentChange}>
                                    <SelectTrigger className="rounded-lg">
                                        <SelectValue placeholder="Seleccionar eje padre..." />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl max-h-56">
                                        {availableParentGroups.map((grp) => (
                                            <SelectItem key={grp.id} value={grp.id} className="text-xs">
                                                {grp.pathLabel} ({formatPercent(grp.localWeightPercentage)})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        {/* SECCIÓN 1: ELEMENTOS HERMANOS YA EXISTENTES (ACCORDEÓN / COLLAPSIBLE) */}
                        {existingDrafts.length > 0 && (
                            <Collapsible
                                open={isExistingExpanded}
                                onOpenChange={setIsExistingExpanded}
                                className="rounded-lg border border-border bg-muted/20 transition-colors"
                            >
                                <CollapsibleTrigger asChild>
                                    <button
                                        type="button"
                                        className="w-full flex items-center justify-between px-3 py-2 text-xs text-foreground hover:bg-muted/40 transition-colors rounded-lg cursor-pointer select-none"
                                    >
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium">
                                                {isSubGroup ? "Instrumentos" : "Ejes"} Existentes ({existingDrafts.length})
                                            </span>
                                            <span className="text-[11px] text-muted-foreground font-normal">
                                                • {existingDrafts.reduce((acc, curr) => acc + (Number(curr.weightPercentage) || 0), 0)}% asignado
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-muted-foreground">
                                            <span className="text-[11px]">
                                                {isExistingExpanded ? "Ocultar" : "Ajustar pesos"}
                                            </span>
                                            <ChevronDown
                                                className={cn(
                                                    "size-3.5 transition-transform duration-200",
                                                    isExistingExpanded && "rotate-180"
                                                )}
                                            />
                                        </div>
                                    </button>
                                </CollapsibleTrigger>

                                <CollapsibleContent className="px-3 pb-2.5 pt-0.5 space-y-1.5">
                                    {existingDrafts.map((sibling) => (
                                        <div
                                            key={sibling.id}
                                            className="flex items-center justify-between gap-3 px-2.5 py-1.5 bg-background rounded-md border border-border text-xs"
                                        >
                                            <span className="truncate flex-1 text-foreground">
                                                {sibling.name}
                                            </span>

                                            <div className="flex items-center gap-1 shrink-0">
                                                <Input
                                                    type="number"
                                                    step="1"
                                                    min="1"
                                                    max="100"
                                                    value={sibling.weightPercentage}
                                                    onChange={(e) =>
                                                        handleUpdateExistingWeight(sibling.id, Number(e.target.value))
                                                    }
                                                    className="w-16 text-center rounded-md"
                                                />
                                                <span className="text-xs text-muted-foreground">%</span>
                                            </div>
                                        </div>
                                    ))}
                                </CollapsibleContent>
                            </Collapsible>
                        )}

                        {/* SECCIÓN 2: NUEVOS ELEMENTOS A CREAR */}
                        <div className="p-3 bg-muted/20 rounded-lg border border-border mt-3 space-y-2.5">
                            <div className="flex items-center justify-between">
                                <Label className="text-xs font-medium flex items-center gap-1.5">
                                    <Plus className="size-3.5 text-primary" />
                                    <span>{isSubGroup ? "Nuevos Instrumentos de Evaluación" : "Nuevos Ejes de Evaluación"}</span>
                                </Label>

                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={handleDistributeEqually}
                                    className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground cursor-pointer"
                                >
                                    <Equal className="size-3 mr-1" />
                                    <span>Distribuir Equitativamente</span>
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {newGroups.map((group, idx) => {
                                    const isExpanded = expandedDescriptionId === group.id
                                    return (
                                        <Collapsible
                                            key={group.id}
                                            open={isExpanded}
                                            onOpenChange={(isOpen) => {
                                                setExpandedDescriptionId(isOpen ? group.id : null)
                                            }}
                                            className="flex flex-col gap-2 p-2 bg-background rounded-lg border border-border"
                                        >
                                            <div className="flex items-center gap-2">
                                                {/* Selector de Color Lenio */}
                                                {(() => {
                                                    const fallbackColor = getPaletteColor(idx)
                                                    const currentColor = group.color || fallbackColor
                                                    return (
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <button
                                                                    type="button"
                                                                    className="size-7 rounded-md flex items-center justify-center shrink-0 border border-border shadow-2xs transition-transform hover:scale-105 cursor-pointer"
                                                                    style={{ backgroundColor: currentColor }}
                                                                    title="Seleccionar color"
                                                                >
                                                                    <Palette
                                                                        className="size-3.5"
                                                                        style={{
                                                                            color: lenioPalette.find((p) => p.hex.toLowerCase() === currentColor.toLowerCase())?.text || "#FFFFFF",
                                                                        }}
                                                                    />
                                                                </button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="start">
                                                                <div className="text-[11px] text-muted-foreground mb-1.5 px-1 font-medium">
                                                                    Paleta de Colores
                                                                </div>
                                                                <div className="grid grid-cols-4 gap-1.5">
                                                                    {lenioPalette.map((p) => {
                                                                        const isSelected = currentColor.toLowerCase() === p.hex.toLowerCase()
                                                                        return (
                                                                            <button
                                                                                key={p.id}
                                                                                type="button"
                                                                                onClick={() => handleUpdateNewGroupColor(group.id, p.hex)}
                                                                                title={p.name}
                                                                                className={cn(
                                                                                    "size-7 rounded-md flex items-center justify-center transition-transform hover:scale-110 cursor-pointer shadow-2xs",
                                                                                    isSelected && "ring-2 ring-offset-1 ring-ring"
                                                                                )}
                                                                                style={{ backgroundColor: p.hex }}
                                                                            >
                                                                                {isSelected && (
                                                                                    <Check className="size-3.5" style={{ color: p.text }} />
                                                                                )}
                                                                            </button>
                                                                        )
                                                                    })}
                                                                </div>
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    )
                                                })()}

                                                <Input
                                                    value={group.name}
                                                    onChange={(e) => handleUpdateNewGroupName(group.id, e.target.value)}
                                                    placeholder={
                                                        isSubGroup
                                                            ? `ej. ${idx === 0 ? "Saber (Cognitivo)" : idx === 1 ? "Hacer (Procedimental)" : "Ser (Actitudinal)"}`
                                                            : `Nombre del eje ${idx + 1}`
                                                    }
                                                    className="rounded-md flex-1"
                                                    autoFocus={idx === 0}
                                                    required
                                                />

                                                <div className="flex items-center gap-1 shrink-0">
                                                    <Input
                                                        type="number"
                                                        step="1"
                                                        min="1"
                                                        max="100"
                                                        value={group.weightPercentage}
                                                        onChange={(e) =>
                                                            handleUpdateNewGroupWeight(group.id, Number(e.target.value))
                                                        }
                                                        className="w-16 text-center rounded-md"
                                                    />
                                                    <span className="text-xs text-muted-foreground">%</span>
                                                </div>

                                                <CollapsibleTrigger asChild>
                                                    <button
                                                        type="button"
                                                        className="size-7 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                                        title={isExpanded ? "Ocultar descripción" : "Añadir descripción"}
                                                    >
                                                        <ChevronDown className={cn("size-3.5 transition-transform duration-200", isExpanded && "rotate-180")} />
                                                    </button>
                                                </CollapsibleTrigger>

                                                {newGroups.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveNewGroupRow(group.id)}
                                                        className="size-7 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive flex items-center justify-center transition-colors cursor-pointer shrink-0"
                                                        title="Eliminar esta fila"
                                                    >
                                                        <Trash2 className="size-3.5" />
                                                    </button>
                                                )}
                                            </div>

                                            <CollapsibleContent>
                                                <Textarea
                                                    value={group.description || ""}
                                                    onChange={(e) => handleUpdateNewGroupDescription(group.id, e.target.value)}
                                                    placeholder="Descripción o criterio del desempeño (opcional)..."
                                                    rows={2}
                                                    className="text-xs rounded-md resize-none font-normal"
                                                />
                                            </CollapsibleContent>
                                        </Collapsible>
                                    )
                                })}
                            </div>

                            {/* Botón para agregar otra fila */}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={handleAddNewGroupRow}
                                className="w-full h-8 text-xs rounded-md gap-1.5 cursor-pointer mt-2"
                            >
                                <Plus className="size-3.5" />
                                <span>Agregar otro {isSubGroup ? "instrumento de evaluación" : "eje de evaluación"}</span>
                            </Button>
                        </div>

                        {/* BANNER DINÁMICO DE VALIDACIÓN DEL 100% */}
                        <div
                            className={cn(
                                "my-3 p-2.5 rounded-lg border flex items-center justify-between transition-colors text-xs",
                                isSum100
                                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-800 dark:text-emerald-300"
                                    : isSumOver
                                        ? "bg-destructive/10 border-destructive/20 text-destructive"
                                        : "bg-amber-500/10 border-amber-500/20 text-amber-800 dark:text-amber-300"
                            )}
                        >
                            <div className="flex items-center gap-2.5 min-w-0">
                                {isSum100 ? (
                                    <CheckCircle2 className="size-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                                ) : (
                                    <AlertTriangle
                                        className={cn("size-4 shrink-0", isSumOver ? "text-destructive" : "text-amber-600")}
                                    />
                                )}
                                <div className="min-w-0">
                                    <div className="font-medium">
                                        {isSum100
                                            ? "Suma exacta del 100.0%"
                                            : isSumOver
                                                ? `Excede el 100% (Suma: ${totalWeightsSum}%)`
                                                : `Incompleto (Suma: ${totalWeightsSum}%)`}
                                    </div>
                                    <div className="text-[11px] opacity-80 truncate">
                                        {isSum100
                                            ? "Distribución equilibrada y lista para registrar."
                                            : isSumOver
                                                ? `Debes reducir ${Number((totalWeightsSum - 100).toFixed(1))}% para poder guardar.`
                                                : `Faltan ${Number((100 - totalWeightsSum).toFixed(1))}% para completar el 100%.`}
                                    </div>
                                </div>
                            </div>

                            <Badge
                                className={cn(
                                    "text-xs px-2 py-0.5 rounded-md font-medium shrink-0 shadow-none border-0",
                                    isSum100
                                        ? "bg-emerald-600 text-white"
                                        : isSumOver
                                            ? "bg-destructive text-destructive-foreground"
                                            : "bg-amber-600 text-white"
                                )}
                            >
                                {totalWeightsSum}%
                            </Badge>
                        </div>

                        <DialogFooter className="gap-2 pt-1">
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => onOpenChange(false)}
                                disabled={isSaving}
                                className="text-xs rounded-lg cursor-pointer"
                            >
                                Cancelar
                            </Button>
                            <Button
                                type="submit"
                                size="sm"
                                disabled={isSaving || !isSum100 || !allNewNamesValid}
                                className="text-xs rounded-lg !bg-gradient-to-r !from-[#19303E] !to-[#1D5969] !text-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                <span>
                                    {isSaving
                                        ? "Guardando..."
                                        : newGroups.length > 1
                                            ? `Guardar ${newGroups.length} ${isSubGroup ? "Instrumentos" : "Ejes"}`
                                            : `Guardar ${isSubGroup ? "Instrumento" : "Eje de Evaluación"}`}
                                </span>
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
