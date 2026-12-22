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
import { Copy, Loader2, X } from "lucide-react"
import { ActividadIcon, EjeIcon, InstrumentoIcon } from "../evaluation-icons"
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
    color: string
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

    /** Los que ya existen, tal como los tiene la persona: Lenio no cambia sus porcentajes */
    const toDrafts = (siblings: GradebookColumn[]): ExistingSiblingDraft[] =>
        siblings.map((s, index) => {
            const current = Number((s.localWeightPercentage ?? (s.weightBps ? s.weightBps / 100 : 0)).toFixed(2))
            return { id: resolveNodeId(s), name: s.name, color: s.colorHex || s.color || getPaletteColor(index), originalWeight: current, weightPercentage: current }
        })

    /** Lo que queda libre para los nuevos */
    const freeWeight = (drafts: ExistingSiblingDraft[]) => Math.max(0, Number((100 - drafts.reduce((sum, d) => sum + d.weightPercentage, 0)).toFixed(2)))

    // Inicializar estado al abrir el diálogo o cambiar el contenedor
    useEffect(() => {
        if (open) {
            const initialIsSub = Boolean(defaultParentId && !isSyntheticId(defaultParentId))
            setIsSubGroup(initialIsSub)
            const initialParent = defaultParentId && !isSyntheticId(defaultParentId) ? defaultParentId : availableParentGroups[0]?.id ?? ""
            setSelectedParentId(initialParent)
            setIsSaving(false)
            setCreationMode("manual")
            setCopyActivities(true)
            setCopyWeights({})

            const targetParent = initialIsSub ? initialParent : null
            const siblings = getSiblings(targetParent)

            const drafts = toDrafts(siblings)
            setExistingDrafts(drafts)
            const initialId = `new_${Date.now()}_1`
            setNewGroups([
                {
                    id: initialId,
                    name: "",
                    weightPercentage: freeWeight(drafts),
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
        const drafts = toDrafts(siblings)
        setExistingDrafts(drafts)
        setNewGroups((prev) => prev.map((g, index) => ({ ...g, weightPercentage: index === 0 ? freeWeight(drafts) : 0 })))
    }

    // Agregar otra fila de nuevo componente
    const handleAddNewGroupRow = () => {
        const newId = `new_${Date.now()}_${newGroups.length + 1}`
        const colorIdx = (existingDrafts.length + newGroups.length) % lenioPalette.length
        setNewGroups((prev) => [...prev, { id: newId, name: "", weightPercentage: 0, color: getPaletteColor(colorIdx) }])

    }

    // Eliminar fila de nuevo componente
    const handleRemoveNewGroupRow = (id: string) => {
        if (newGroups.length <= 1 && existingDrafts.length === 0) return
        const filtered = newGroups.filter((g) => g.id !== id)
        setNewGroups(filtered)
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

    const allWeightsSet = [...existingDrafts, ...newGroups].every((g) => g.weightPercentage > 0)
    const allNewNamesValid = newGroups.every((g) => g.name.trim().length > 0)

    // Lo que se copia del otro eje: sus instrumentos y, si tiene actividades sueltas, también esas
    const [copyWeights, setCopyWeights] = useState<Record<string, number>>({})
    const activitiesOf = (nodeId: string) => columns.filter((c) => c.type === "Leaf" && (c.parentId === nodeId || c.parentNodeId === nodeId))
    const copyRows = [...(selectedSourceAxis?.instruments ?? []), ...(copyActivities ? (selectedSourceAxis?.directActivities ?? []) : [])]
    const copyWeightOf = (row: GradebookColumn) => copyWeights[row.id] ?? Number((row.localWeightPercentage ?? (row.weightBps ? row.weightBps / 100 : 0)).toFixed(2))
    const copyTotal = Number(([...existingDrafts.map((d) => d.weightPercentage), ...copyRows.map(copyWeightOf)].reduce((sum, w) => sum + w, 0)).toFixed(2))
    const canCopy = copyRows.length > 0 && Math.abs(copyTotal - 100) < 0.1 && copyRows.every((r) => copyWeightOf(r) > 0) && existingDrafts.every((d) => d.weightPercentage > 0)

    const handleCopyEqually = () => {
        const count = existingDrafts.length + copyRows.length
        if (count === 0) return
        const base = Math.floor(100 / count)
        const last = 100 - base * (count - 1)
        setExistingDrafts((prev) => prev.map((item) => ({ ...item, weightPercentage: base })))
        setCopyWeights(Object.fromEntries(copyRows.map((row, i) => [row.id, i === copyRows.length - 1 ? last : base])))
    }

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

            notify.success(`Creamos ${newGroups.length > 1 ? (isSubGroup ? "los instrumentos" : "los ejes") : isSubGroup ? "el instrumento" : "el eje"} de evaluación`, newGroups.map((g) => g.name.trim()).join(", "), { icon: isSubGroup ? <InstrumentoIcon className="size-5 text-primary" /> : <EjeIcon className="size-5 text-primary" /> })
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

            const siblingAdjustments: SiblingWeightAdjustmentDto[] | null = hasRealExisting
                ? validExistingDrafts.map((existing) => ({
                    nodeId: existing.id,
                    weightBps: Math.round(existing.weightPercentage * 100),
                    newWeightBps: Math.round(existing.weightPercentage * 100),
                }))
                : null

            const nodesToCreate: BulkEvaluationNodeItem[] = sourceInsts.map((inst, idx) => {
                const effectiveColor = inst.colorHex || inst.color || getPaletteColor(validExistingDrafts.length + idx)
                const instWeight = copyWeightOf(inst)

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
                    const actWeight = copyWeightOf(act)
                    nodesToCreate.push({
                        name: act.name,
                        weightBps: Math.round(actWeight * 100),
                        nodeType: 2,
                        orderIndex: (hasRealExisting ? validExistingDrafts.length : 0) + sourceInsts.length + aIdx,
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
    const NounIcon = isSubGroup ? InstrumentoIcon : EjeIcon

    const percentInput = (value: number, onChange: (value: number) => void, label: string) => (
        <div className="relative w-24 shrink-0">
            <Input type="number" min="1" max="100" step="any" value={value || ""} placeholder="0" onChange={(e) => onChange(Number(e.target.value))} aria-label={label} className="pr-7 text-right tabular-nums" />
            <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-muted-foreground">%</span>
        </div>
    )

    const parentSelect = isSubGroup && availableParentGroups.length > 1 && (
        <div className="flex items-center gap-3">
            <Label className="shrink-0">Eje de evaluación</Label>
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
            <DialogContent className={`${nodeDialogClass} max-h-[calc(100svh-2rem)] min-h-[min(32rem,calc(100svh-2rem))] sm:max-w-2xl`}>
                <NodeDialogHeader
                    tag="Estructura de evaluación"
                    title={isCopying ? "Copiar de otro eje" : `Nuevo ${noun} de evaluación`}
                    help={
                        isCopying
                            ? undefined
                            : isSubGroup
                              ? "Un instrumento agrupa actividades del mismo tipo dentro de un eje, como talleres, tareas, evaluaciones, proyectos o autoevaluación. Cada uno pesa un porcentaje del eje."
                              : "Un eje es el gran criterio desde el que valoras el aprendizaje en el periodo. Cada uno pesa un porcentaje de la nota. Puede ser una dimensión (Saber, Hacer, Ser), una competencia, un desempeño o un solo eje que reúna todo."
                    }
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

                            <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                                <p className="text-xs text-muted-foreground">Se copian</p>
                                <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={handleCopyEqually}>
                                    Repartir por igual
                                </Button>
                            </div>
                            <ul className="divide-y divide-border">
                                {copyRows.map((row) => (
                                    <li key={row.id} className="flex items-center gap-3 py-1.5">
                                        {row.type === "Group" ? (
                                            <InstrumentoIcon className="size-4 shrink-0" style={{ color: row.colorHex || row.color || getPaletteColor(0) }} />
                                        ) : (
                                            <ActividadIcon className="size-4 shrink-0 text-muted-foreground" />
                                        )}
                                        <span className="min-w-0 flex-1 text-sm break-words text-foreground">
                                            {row.name}
                                            {copyActivities && row.type === "Group" && activitiesOf(row.id).length > 0 && (
                                                <span className="block text-xs text-muted-foreground">{activitiesOf(row.id).map((act) => act.name).join(", ")}</span>
                                            )}
                                        </span>
                                        {percentInput(copyWeightOf(row), (value) => setCopyWeights((prev) => ({ ...prev, [row.id]: value })), `Porcentaje de ${row.name}`)}
                                    </li>
                                ))}
                            </ul>

                            {existingDrafts.length > 0 && (
                                <div className="space-y-2 border-t border-border pt-3">
                                    <p className="text-xs text-muted-foreground">Los instrumentos que ya tienes</p>
                                    <ul className="divide-y divide-border">
                                        {existingDrafts.map((sibling) => (
                                            <li key={sibling.id} className="flex items-center gap-3 py-1.5">
                                                <InstrumentoIcon className="size-4 shrink-0" style={{ color: sibling.color }} />
                                                <span className="min-w-0 flex-1 text-sm break-words text-foreground">{sibling.name}</span>
                                                {percentInput(sibling.weightPercentage, (value) => handleUpdateExistingWeight(sibling.id, value), `Porcentaje de ${sibling.name}`)}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <p className={`flex justify-between px-2 text-sm tabular-nums ${Math.abs(copyTotal - 100) < 0.1 ? "text-muted-foreground" : "text-destructive"}`} aria-live="polite">
                            <span>{Math.abs(copyTotal - 100) < 0.1 ? "Total" : copyTotal > 100 ? `Sobra ${Number((copyTotal - 100).toFixed(2))} %` : `Falta ${Number((100 - copyTotal).toFixed(2))} %`}</span>
                            <span className="font-medium">{copyTotal} %</span>
                        </p>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setCreationMode("manual")} disabled={isSaving}>
                                Volver
                            </Button>
                            <Button type="button" onClick={handleCopyFromAxis} disabled={isSaving || !canCopy}>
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
                                        <NounIcon className="size-3.5" />
                                        Agregar otro
                                    </Button>
                                    {isSubGroup && (
                                        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => setCreationMode("copy")} disabled={candidateSourceAxes.length === 0}>
                                            <Copy className="size-3.5" />
                                            Copiar de otro eje
                                        </Button>
                                    )}
                                    {isSubGroup && candidateSourceAxes.length === 0 && (
                                        <span className="text-xs text-muted-foreground">Ningún otro eje tiene instrumentos todavía.</span>
                                    )}
                                </div>
                            </div>

                            {existingDrafts.length > 0 && (
                                <div className="space-y-2 border-t border-border pt-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs text-muted-foreground">Los {noun}s que ya tienes</p>
                                        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={handleDistributeEqually}>
                                            Repartir por igual
                                        </Button>
                                    </div>
                                    <ul className="divide-y divide-border">
                                        {existingDrafts.map((sibling) => (
                                            <li key={sibling.id} className="flex items-center gap-3 py-1.5">
                                                <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: sibling.color }} />
                                                <span className="min-w-0 flex-1 text-sm break-words text-foreground">{sibling.name}</span>
                                                {percentInput(sibling.weightPercentage, (value) => handleUpdateExistingWeight(sibling.id, value), `Porcentaje de ${sibling.name}`)}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>

                        <p className={`flex justify-between px-2 text-sm tabular-nums ${isSum100 ? "text-muted-foreground" : "text-destructive"}`} aria-live="polite">
                            <span>{isSum100 ? "Total" : totalWeightsSum > 100 ? `Sobra ${Number((totalWeightsSum - 100).toFixed(2))} %` : `Falta ${Number((100 - totalWeightsSum).toFixed(2))} %`}</span>
                            <span className="font-medium">{totalWeightsSum} %</span>
                        </p>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={isSaving || !isSum100 || !allWeightsSet || !allNewNamesValid}>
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
