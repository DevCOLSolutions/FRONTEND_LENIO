"use client"

import React, { useState, useEffect, useMemo } from "react"
import { Dialog, DialogContent, DialogFooter } from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Checkbox } from "@workspace/ui/components/checkbox"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { GradebookColumn, SiblingWeightAdjustmentDto, BulkEvaluationNodeItem } from "@/types/gradebook"
import { useBulkCreateEvaluationNodes } from "@/hooks/evaluations/use-evaluation-nodes"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { lenioPalette } from "@/lib/palette"
import { Copy, Layers, Loader2, Plus, X } from "lucide-react"
import { ColorDot, NodeDialogHeader, nodeDialogClass } from "./node-dialog-parts"

const getPaletteColor = (index: number) => lenioPalette[index % lenioPalette.length]?.hex || "#3E8B76"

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

    const [isSubGroup, setIsSubGroup] = useState<boolean>(Boolean(defaultParentId))
    const [selectedParentId, setSelectedParentId] = useState<string>(defaultParentId || "")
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

    // Borrador de pesos para hermanos existentes
    const [existingDrafts, setExistingDrafts] = useState<ExistingSiblingDraft[]>([])

    // Lista de nuevos componentes a crear
    const [newGroups, setNewGroups] = useState<NewGroupItem[]>([
        { id: `new_${Date.now()}_1`, name: "", weightPercentage: 100 },
    ])
    const [isExistingExpanded, setIsExistingExpanded] = useState<boolean>(false)

    // Inicializar estado al abrir el diálogo o cambiar el contenedor
    useEffect(() => {
        if (open) {
            const initialIsSub = Boolean(defaultParentId && !isSyntheticId(defaultParentId))
            setIsSubGroup(initialIsSub)
            const initialParent = defaultParentId && !isSyntheticId(defaultParentId) ? defaultParentId : availableParentGroups[0]?.id ?? ""
            setSelectedParentId(initialParent)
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

    }

    // Eliminar fila de nuevo componente
    const handleRemoveNewGroupRow = (id: string) => {
        if (newGroups.length <= 1 && existingDrafts.length === 0) return
        const filtered = newGroups.filter((g) => g.id !== id)
        setNewGroups(filtered)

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

    }

    // Cálculo dinámico de la suma total
    const totalWeightsSum = useMemo(() => {
        const existingSum = existingDrafts.reduce((acc, curr) => acc + (Number(curr.weightPercentage) || 0), 0)
        const newSum = newGroups.reduce((acc, curr) => acc + (Number(curr.weightPercentage) || 0), 0)
        return Number((existingSum + newSum).toFixed(2))
    }, [existingDrafts, newGroups])

    const isSum100 = Math.abs(totalWeightsSum - 100) < 0.1

    const allNewNamesValid = newGroups.every((g) => g.name.trim().length > 0)

    // Guardado masivo y atómico en el Backend
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        if (!allNewNamesValid) {
            const msg = "Por favor ingresa un nombre para cada uno de los nuevos elementos."
            notify.error("Faltan nombres", msg)
            return
        }

        if (!isSum100) {
            const msg = `La suma de todos los elementos debe ser exactamente 100.0%. Actualmente suma ${totalWeightsSum}%.`
            notify.error("Los porcentajes no suman 100", msg)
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

            notify.success(newGroups.length > 1 ? (isSubGroup ? "Creamos los instrumentos" : "Creamos los ejes") : (isSubGroup ? "Creamos el instrumento" : "Creamos el eje"), `${newGroups.length} en total, repartidos al 100 %.`, { icon: <Layers className="size-5 text-primary" /> })
            onOpenChange(false)
        } catch (err: any) {
            console.error("[CreateEvaluationGroupDialog Error]", err)
            const exactErrorMsg = getApiErrorMessage(err, "No se pudieron guardar los elementos.")
            notify.error("No pudimos guardar", exactErrorMsg)
        } finally {
            setIsSaving(false)
        }
    }

    const handleCopyFromAxis = async () => {
        if (!selectedSourceAxisId || !selectedSourceAxis) {
            notify.error("Elige el eje", "Por favor selecciona el eje de evaluación del cual deseas copiar.")
            return
        }

        setIsSaving(true)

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
                notify.error("No hay nada que copiar", "El eje seleccionado no contiene instrumentos ni actividades para duplicar.")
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

            notify.success("Copiamos los instrumentos", `${sourceInsts.length} desde ${selectedSourceAxis.name}.`, { icon: <Copy className="size-5 text-primary" /> })

            onOpenChange(false)
        } catch (err: any) {
            console.error("[CopyFromAxis Error]", err)
            const exactErrorMsg = getApiErrorMessage(err, "No se pudieron duplicar los instrumentos.")
            notify.error("No pudimos duplicar", exactErrorMsg)
        } finally {
            setIsSaving(false)
        }
    }

    const noun = isSubGroup ? "instrumento" : "eje"
    const isCopying = creationMode === "copy"
    // Los que ya existen solo se muestran si la persona quiere ajustarlos o si las cuentas no dan
    const showExisting = existingDrafts.length > 0 && (isExistingExpanded || !isSum100)

    const percentInput = (value: number, onChange: (value: number) => void, label: string) => (
        <div className="relative w-24 shrink-0">
            <Input type="number" min="1" max="100" value={value} onChange={(e) => onChange(Number(e.target.value))} aria-label={label} className="pr-7 text-right tabular-nums" />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">%</span>
        </div>
    )

    const parentSelect = isSubGroup && availableParentGroups.length > 1 && (
        <div className="space-y-1.5">
            <Label>Eje</Label>
            <Select value={selectedParentId} onValueChange={handleParentChange}>
                <SelectTrigger className="w-full">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {availableParentGroups.map((group) => (
                        <SelectItem key={group.id} value={group.id}>
                            {group.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    )

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className={`${nodeDialogClass} h-[min(32rem,calc(100svh-2rem))] sm:max-w-md`}>
                <NodeDialogHeader
                    tag={isSubGroup ? (effectiveParentGroup?.name ?? "Valoraciones") : "Valoraciones"}
                    title={isCopying ? "Copiar de otro eje" : `Nuevo ${noun}`}
                />

                {isCopying ? (
                    <>
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-2 py-1">
                            <div className="space-y-1.5">
                                <Label>Copiar desde</Label>
                                <Select value={selectedSourceAxisId} onValueChange={setSelectedSourceAxisId}>
                                    <SelectTrigger className="w-full">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {candidateSourceAxes.map((axis) => (
                                            <SelectItem key={axis.id} value={axis.id}>
                                                {axis.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            <label className="flex items-center gap-2 text-sm text-foreground">
                                <Checkbox checked={copyActivities} onCheckedChange={(checked) => setCopyActivities(checked === true)} />
                                Con sus actividades
                            </label>
                            <ul className="space-y-2">
                                {selectedSourceAxis?.instruments.map((instrument) => (
                                    <li key={instrument.id} className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
                                        <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: instrument.colorHex || instrument.color || getPaletteColor(0) }} />
                                        <span className="min-w-0 break-words text-foreground">{instrument.name}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setCreationMode("manual")} disabled={isSaving}>
                                Volver
                            </Button>
                            <Button type="button" onClick={handleCopyFromAxis} disabled={isSaving || !selectedSourceAxis}>
                                {isSaving && <Loader2 className="size-4 animate-spin" />}
                                Copiar
                            </Button>
                        </DialogFooter>
                    </>
                ) : (
                    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col gap-4">
                        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-2 py-1">
                            {parentSelect}

                            <div className="space-y-2">
                                {newGroups.map((group, index) => (
                                    <div key={group.id} className="flex items-center gap-2">
                                        <ColorDot value={group.color || getPaletteColor(index)} onChange={(hex) => handleUpdateNewGroupColor(group.id, hex)} />
                                        <Input
                                            value={group.name}
                                            onChange={(e) => handleUpdateNewGroupName(group.id, e.target.value)}
                                            placeholder={`Nombre del ${noun}`}
                                            aria-label={`Nombre del ${noun}`}
                                            autoFocus={index === newGroups.length - 1}
                                        />
                                        {percentInput(group.weightPercentage, (value) => handleUpdateNewGroupWeight(group.id, value), "Porcentaje")}
                                        {newGroups.length > 1 && (
                                            <Button type="button" variant="ghost" size="icon" className="shrink-0" onClick={() => handleRemoveNewGroupRow(group.id)} aria-label="Quitar">
                                                <X className="size-4" />
                                            </Button>
                                        )}
                                    </div>
                                ))}
                                <div className="flex flex-wrap items-center gap-1">
                                    <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={handleAddNewGroupRow}>
                                        <Plus className="size-3.5" />
                                        Agregar otro
                                    </Button>
                                    {isSubGroup && candidateSourceAxes.length > 0 && (
                                        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setCreationMode("copy")}>
                                            <Copy className="size-3.5" />
                                            Copiar de otro eje
                                        </Button>
                                    )}
                                </div>
                            </div>

                            {existingDrafts.length > 0 && (
                                <div className="space-y-2 border-t border-border pt-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs text-muted-foreground">
                                            {showExisting ? `Los ${noun}s que ya tienes` : `Los ${noun}s que ya tienes se ajustan solos.`}
                                        </p>
                                        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={showExisting ? handleDistributeEqually : () => setIsExistingExpanded(true)}>
                                            {showExisting ? "Repartir por igual" : "Ajustar"}
                                        </Button>
                                    </div>
                                    {showExisting &&
                                        existingDrafts.map((sibling) => (
                                            <div key={sibling.id} className="flex items-center gap-2">
                                                <span className="min-w-0 flex-1 text-sm break-words text-foreground">{sibling.name}</span>
                                                {percentInput(sibling.weightPercentage, (value) => handleUpdateExistingWeight(sibling.id, value), `Porcentaje de ${sibling.name}`)}
                                            </div>
                                        ))}
                                </div>
                            )}

                            {!isSum100 && <p className="text-xs text-destructive">Los porcentajes suman {totalWeightsSum} %; deben sumar 100 %.</p>}
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSaving || !isSum100 || !allNewNamesValid}>
                                {isSaving && <Loader2 className="size-4 animate-spin" />}
                                {newGroups.length > 1 ? `Crear ${newGroups.length} ${noun}s` : `Crear ${noun}`}
                            </Button>
                        </DialogFooter>
                    </form>
                )}
            </DialogContent>
        </Dialog>
    )
}
