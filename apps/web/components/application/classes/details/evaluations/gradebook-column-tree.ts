import type { GradebookColumn } from "@/types/gradebook"
import { lenioPalette } from "@/lib/palette"
import type { DisplayCol, RootGroupTreeItem, SubgroupTreeItem } from "./gradebook-calculations"
import { DEFAULT_PALETTE_HEX, defaultPaletteOrder } from "./gradebook-layout"

export interface GroupOverride {
    name?: string
    colorHex?: string
    paletteId?: string
}

export interface ColumnTreeInput {
    /** Columnas del periodo ya filtradas */
    columns: GradebookColumn[]
    selectedPeriodId: string
    groupOverrides: Map<string, GroupOverride>
    hiddenSummaryNodeIds: Set<string>
    showInstrumentTotals: boolean
}

export interface ColumnTreeResult {
    rootGroupTree: RootGroupTreeItem[]
    displayColumns: DisplayCol[]
    hasAnySubgroups: boolean
}

/**
 * Construye el árbol jerárquico de columnas (Eje → Instrumento → Actividad + columnas de aporte)
 * y la lista plana de columnas visibles. Es una función pura: no depende de React.
 */
export function buildColumnTree({
    columns,
    selectedPeriodId,
    groupOverrides,
    hiddenSummaryNodeIds,
    showInstrumentTotals,
}: ColumnTreeInput): ColumnTreeResult {
    const allCols = columns
    const allGroups = allCols.filter((c) => c.type === "Group")
    const allLeaves = allCols.filter((c) => c.type === "Leaf").sort((a, b) => a.orderIndex - b.orderIndex)

    // 1. Grupos raíz
    const rootGroups = allGroups.filter(
        (g) => !g.parentId || g.parentId === "root-general" || g.parentId === selectedPeriodId || !allGroups.some((x) => x.id === g.parentId)
    ).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))

    const tree: RootGroupTreeItem[] = []
    const flatDisplayCols: DisplayCol[] = []
    let anySubgroupFound = false
    let activityCounter = 1

    // 1. Calcular el peso total de todos los Ejes de evaluación (raíz) para reparto proporcional
    const totalRgWeight = rootGroups.reduce((sum, rg) => {
        const w = rg.globalWeightPercentage ?? rg.localWeightPercentage ?? rg.weightPercentage ?? (rg.weightBps ? rg.weightBps / 100 : 0)
        return sum + w
    }, 0)

    for (let idx = 0; idx < rootGroups.length; idx++) {
        const rg = rootGroups[idx]
        if (!rg) continue

        const defaultPal = lenioPalette.find((p) => p.id === defaultPaletteOrder[idx % defaultPaletteOrder.length])
        const defaultHex = defaultPal?.hex || DEFAULT_PALETTE_HEX
        const override = groupOverrides.get(rg.id)
        const activeColorHex = override?.colorHex || (rg as any).color || rg.colorHex || defaultHex
        const effectiveName = override?.name || rg.name || "Eje de evaluación"

        const effectiveRg: GradebookColumn = {
            ...rg,
            name: effectiveName,
            colorHex: activeColorHex,
        }

        // Porcentaje del Eje dentro del total disponible (100%)
        const rgRawWeight = rg.globalWeightPercentage ?? rg.localWeightPercentage ?? rg.weightPercentage ?? (rg.weightBps ? rg.weightBps / 100 : 0)
        const rgPercent = totalRgWeight > 0 ? (rgRawWeight / totalRgWeight) * 100 : 100 / (rootGroups.length || 1)

        const subGroups = allGroups.filter((g) => g.parentId === rg.id).sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
        if (subGroups.length > 0) anySubgroupFound = true

        // Peso total de los instrumentos dentro de este Eje
        const totalSgWeight = subGroups.reduce((sum, sg) => {
            const w = sg.localWeightPercentage ?? sg.weightPercentage ?? (sg.weightBps ? sg.weightBps / 100 : 0)
            return sum + w
        }, 0)

        const directLeafCols = allLeaves.filter((l) => l.parentId === rg.id)
        const directPercent = directLeafCols.length > 0
            ? Number((rgPercent / directLeafCols.length).toFixed(2))
            : Number(rgPercent.toFixed(2))

        const directLeaves: DisplayCol[] = directLeafCols.map((leaf) => ({
            id: leaf.id,
            name: leaf.name,
            index: activityCounter++,
            type: "Leaf",
            rootGroupId: rg.id,
            rootGroupName: effectiveName,
            subgroupId: null,
            subgroupName: null,
            localWeightPercentage: leaf.localWeightPercentage ?? 0,
            globalWeightPercentage: leaf.globalWeightPercentage,
            dueDate: leaf.dueDate,
            description: (leaf as any).description || null,
            colorHex: (leaf as any).color || leaf.colorHex || activeColorHex,
            parentColorHex: activeColorHex,
            rootColorHex: activeColorHex,
            originalCol: leaf,
            widthPercent: directPercent,
        }))

        const subgroupsItems: SubgroupTreeItem[] = []
        for (let sIdx = 0; sIdx < subGroups.length; sIdx++) {
            const sg = subGroups[sIdx]
            if (!sg) continue

            const sgOverride = groupOverrides.get(sg.id)
            const sgDefaultPal = lenioPalette.find((p) => p.id === defaultPaletteOrder[(idx + sIdx + 1) % defaultPaletteOrder.length])
            const sgDefaultHex = sgDefaultPal?.hex || DEFAULT_PALETTE_HEX
            const sgColorHex = sgOverride?.colorHex || (sg as any).color || sg.colorHex || sgDefaultHex
            const sgEffectiveName = sgOverride?.name || sg.name || "Instrumento de evaluación"

            const effectiveSg: GradebookColumn = {
                ...sg,
                name: sgEffectiveName,
                colorHex: sgColorHex,
            }

            // Calcular la proporción del instrumento según su ponderación asignada
            const sgRawWeight = sg.localWeightPercentage ?? sg.weightPercentage ?? (sg.weightBps ? sg.weightBps / 100 : 0)
            let sgShareOfRg = 1 / (subGroups.length || 1)
            if (totalSgWeight > 0) {
                const effectiveWeight = sgRawWeight > 0 ? sgRawWeight : Math.min(5, totalSgWeight * 0.05)
                const adjustedTotal = subGroups.reduce((sum, s) => {
                    const w = s.localWeightPercentage ?? s.weightPercentage ?? (s.weightBps ? s.weightBps / 100 : 0)
                    return sum + (w > 0 ? w : Math.min(5, totalSgWeight * 0.05))
                }, 0)
                sgShareOfRg = adjustedTotal > 0 ? effectiveWeight / adjustedTotal : 1 / (subGroups.length || 1)
            }
            const instrumentPercent = rgPercent * sgShareOfRg

            const rawSgLeaves = allLeaves.filter((l) => l.parentId === sg.id)
            const sgLeavesCount = rawSgLeaves.length
            const leafPercent = sgLeavesCount > 0
                ? Number((instrumentPercent / sgLeavesCount).toFixed(2))
                : Number(instrumentPercent.toFixed(2))

            const sgLeaves = rawSgLeaves.map((leaf) => ({
                id: leaf.id,
                name: leaf.name,
                index: activityCounter++,
                type: "Leaf" as const,
                rootGroupId: rg.id,
                rootGroupName: effectiveName,
                subgroupId: sg.id,
                subgroupName: sgEffectiveName,
                localWeightPercentage: leaf.localWeightPercentage ?? 0,
                globalWeightPercentage: leaf.globalWeightPercentage,
                dueDate: leaf.dueDate,
                description: (leaf as any).description || null,
                colorHex: (leaf as any).color || leaf.colorHex || sgColorHex,
                parentColorHex: sgColorHex,
                rootColorHex: activeColorHex,
                originalCol: leaf,
                widthPercent: leafPercent,
            }))

            // 🎯 Columna de Resumen / Subtotal del Instrumento (nodo no-leaf)
            const isSgSummaryHidden = !showInstrumentTotals || hiddenSummaryNodeIds.has(sg.id)
            const sgSummaryCol: DisplayCol = {
                id: `summary_${sg.id}`,
                name: `Total ${sgEffectiveName}`,
                index: 0,
                type: "SubgroupSummary",
                rootGroupId: rg.id,
                rootGroupName: effectiveName,
                subgroupId: sg.id,
                subgroupName: sgEffectiveName,
                localWeightPercentage: sgRawWeight,
                globalWeightPercentage: sg.globalWeightPercentage,
                colorHex: sgColorHex,
                originalCol: effectiveSg,
            }

            if (sgLeaves.length === 0) {
                const emptySubCol: DisplayCol = {
                    id: `empty_${sg.id}`,
                    name: "Sin actividades",
                    index: 0,
                    type: "EmptyGroup",
                    rootGroupId: rg.id,
                    rootGroupName: effectiveName,
                    subgroupId: sg.id,
                    subgroupName: sgEffectiveName,
                    localWeightPercentage: 0,
                    colorHex: sgColorHex,
                    originalCol: effectiveSg,
                    widthPercent: Number(instrumentPercent.toFixed(2)),
                }
                subgroupsItems.push({
                    subgroup: effectiveSg,
                    leaves: [emptySubCol],
                    summaryCol: sgSummaryCol,
                    colSpan: isSgSummaryHidden ? 1 : 2,
                })
            } else {
                subgroupsItems.push({
                    subgroup: effectiveSg,
                    leaves: sgLeaves,
                    summaryCol: sgSummaryCol,
                    colSpan: isSgSummaryHidden ? sgLeaves.length : sgLeaves.length + 1,
                })
            }
        }

        const allRgColumns: DisplayCol[] = [
            ...subgroupsItems.flatMap((sg) => {
                const isHidden = !showInstrumentTotals || hiddenSummaryNodeIds.has(sg.subgroup.id)
                return isHidden ? sg.leaves : [...sg.leaves, sg.summaryCol]
            }),
            ...directLeaves,
        ]

        const allRgLeaves: DisplayCol[] = [
            ...subgroupsItems.flatMap((sg) => sg.leaves),
            ...directLeaves,
        ]

        // 🎯 Columna de Resumen / Subtotal del Componente con tema de color personalizado
        const isRgSummaryHidden = hiddenSummaryNodeIds.has(rg.id)
        const summaryCol: DisplayCol = {
            id: `summary_${rg.id}`,
            name: `Total ${effectiveName}`,
            index: 0,
            type: "ComponentSummary",
            rootGroupId: rg.id,
            rootGroupName: effectiveName,
            localWeightPercentage: rg.localWeightPercentage || 100,
            globalWeightPercentage: rg.globalWeightPercentage,
            colorHex: activeColorHex,
            originalCol: effectiveRg,
        }

        if (allRgColumns.length === 0) {
            const emptyRootCol: DisplayCol = {
                id: `empty_${rg.id}`,
                name: "Sin actividades",
                index: 0,
                type: "EmptyGroup",
                rootGroupId: rg.id,
                rootGroupName: effectiveName,
                localWeightPercentage: 0,
                colorHex: activeColorHex,
                originalCol: effectiveRg,
                widthPercent: Number(rgPercent.toFixed(2)),
            }
            tree.push({
                rootGroup: effectiveRg,
                subgroups: [],
                directLeaves: [],
                allLeaves: [emptyRootCol],
                summaryCol,
                totalSpan: isRgSummaryHidden ? 1 : 2,
            })
            flatDisplayCols.push(emptyRootCol)
            if (!isRgSummaryHidden) flatDisplayCols.push(summaryCol)
        } else {
            tree.push({
                rootGroup: effectiveRg,
                subgroups: subgroupsItems,
                directLeaves,
                allLeaves: allRgLeaves,
                summaryCol,
                totalSpan: allRgColumns.length + (isRgSummaryHidden ? 0 : 1),
            })
            flatDisplayCols.push(...allRgColumns)
            if (!isRgSummaryHidden) flatDisplayCols.push(summaryCol)
        }
    }

    // Hojas huérfanas
    const orphanLeaves = allLeaves.filter((l) => !allGroups.some((g) => g.id === l.parentId))
    if (orphanLeaves.length > 0) {
        const orphanGroup: GradebookColumn = {
            id: "orphan-group",
            name: "Otras Actividades",
            type: "Group",
            localWeightPercentage: 0,
            globalWeightPercentage: 0,
            orderIndex: 999,
            colorHex: "#3E8B76",
        }
        const orphanCols: DisplayCol[] = orphanLeaves.map((leaf) => ({
            id: leaf.id,
            name: leaf.name,
            index: activityCounter++,
            type: "Leaf",
            rootGroupId: "orphan-group",
            rootGroupName: "Otras Actividades",
            localWeightPercentage: leaf.localWeightPercentage ?? 0,
            globalWeightPercentage: leaf.globalWeightPercentage,
            dueDate: leaf.dueDate,
            description: (leaf as any).description || null,
            colorHex: "#3E8B76",
            parentColorHex: "#3E8B76",
            originalCol: leaf,
            widthPercent: Number((100 / (orphanLeaves.length || 1)).toFixed(2)),
        }))

        const orphanSummaryCol: DisplayCol = {
            id: "summary_orphan-group",
            name: "Total Otras",
            index: 0,
            type: "ComponentSummary",
            rootGroupId: "orphan-group",
            rootGroupName: "Otras Actividades",
            localWeightPercentage: 0,
            colorHex: "#3E8B76",
            originalCol: orphanGroup,
        }

        const isOrphanHidden = hiddenSummaryNodeIds.has("orphan-group")
        tree.push({
            rootGroup: orphanGroup,
            subgroups: [],
            directLeaves: orphanCols,
            allLeaves: orphanCols,
            summaryCol: orphanSummaryCol,
            totalSpan: orphanCols.length + (isOrphanHidden ? 0 : 1),
        })
        flatDisplayCols.push(...orphanCols)
        if (!isOrphanHidden) {
            flatDisplayCols.push(orphanSummaryCol)
        }
    }

    return {
        rootGroupTree: tree,
        displayColumns: flatDisplayCols,
        hasAnySubgroups: anySubgroupFound,
    }

}
