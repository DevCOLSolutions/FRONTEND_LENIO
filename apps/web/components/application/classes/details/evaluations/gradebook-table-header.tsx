"use client"

import React from "react"
import { GradebookColumn, GradebookStudent } from "@/types/gradebook"
import { getNodeColorTheme } from "./gradebook-layout"
import { formatPercent, type DisplayCol, type RootGroupTreeItem } from "./gradebook-calculations"
import { EjeIcon, InstrumentoIcon, ActividadIcon } from "./evaluation-icons"
import { NodeMenuItems, type NodeAction } from "./gradebook-node-menu"
import { Plus, FolderTree, MoreHorizontal, Eye, EyeOff } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { TableHeader, TableHead, TableRow } from "@workspace/ui/components/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuSeparator, ContextMenuTrigger } from "@workspace/ui/components/context-menu"

interface HeaderProps {
    rootGroupTree: RootGroupTreeItem[]
    displayColumns: DisplayCol[]
    hasRootGroups: boolean
    hasAnySubgroups: boolean
    effectiveHeaderRowSpan: number
    isPeriodClosed: boolean
    filteredStudents: GradebookStudent[]
    hiddenSummaryNodeIds: Set<string>
    areAllSummariesHidden: boolean
    showInstrumentTotals: boolean
    setShowInstrumentTotals: (v: boolean | ((prev: boolean) => boolean)) => void
    toggleHideAllSummaries: () => void
    toggleHideSummary: (nodeId: string, nodeName?: string) => void
    handleOpenActivityDetails: (col: DisplayCol) => void
    ejeActions: (rootGroup: GradebookColumn) => NodeAction[]
    instrumentoActions: (rootGroup: GradebookColumn, subgroup: GradebookColumn) => NodeAction[]
    actividadActions: (col: DisplayCol, parentGroupId?: string | null) => NodeAction[]
    onAddActivityInGroup?: (groupId: string, colorHex?: string) => void
    onAddSubcomponent?: (groupId: string) => void
    onAddRootGroup?: () => void
}

/** Muestra el nombre completo al pasar el mouse sobre una cabecera cuyo texto puede quedar truncado. */
function FullNameTip({ label, children }: { label: React.ReactNode; children: React.ReactElement }) {
    return (
        <TooltipProvider delayDuration={300}>
            <Tooltip>
                <TooltipTrigger asChild>{children}</TooltipTrigger>
                <TooltipContent side="bottom">{label}</TooltipContent>
            </Tooltip>
        </TooltipProvider>
    )
}

export function GradebookTableHeader({ actividadActions, areAllSummariesHidden, displayColumns, effectiveHeaderRowSpan, ejeActions, filteredStudents, handleOpenActivityDetails, hasAnySubgroups, hasRootGroups, hiddenSummaryNodeIds, instrumentoActions, isPeriodClosed, onAddActivityInGroup, onAddRootGroup, onAddSubcomponent, rootGroupTree, setShowInstrumentTotals, showInstrumentTotals, toggleHideAllSummaries, toggleHideSummary }: HeaderProps) {
    return (
    <TableHeader className="sticky top-0 z-30 bg-muted/95 backdrop-blur-xs">
                {/* FILA 1: COMPONENTES PRINCIPALES (RAÍZ) */}
                <TableRow className="h-8">
                    <TableHead
                        rowSpan={effectiveHeaderRowSpan}
                        className="sticky left-0 z-40 p-2.5 text-xs text-foreground bg-muted align-middle border-b border-r border-border overflow-hidden"
                        style={{ width: "var(--student-col)", minWidth: "var(--student-col)", maxWidth: "var(--student-col)" }}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-medium">Estudiantes ({filteredStudents.length})</span>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                                {hasRootGroups && !isPeriodClosed && onAddRootGroup && (
                                    <Button type="button" variant="outline" size="sm" className="h-7 gap-1 px-2 text-xs font-normal" onClick={onAddRootGroup} title="Nuevo eje de evaluación">
                                        <Plus className="size-3.5" />
                                        Eje
                                    </Button>
                                )}
                                {hasAnySubgroups && (
                                    <Button
                                        type="button"
                                        variant={showInstrumentTotals ? "secondary" : "ghost"}
                                        size="sm"
                                        className="h-7 gap-1 px-2 text-xs font-normal text-muted-foreground"
                                        onClick={() => setShowInstrumentTotals((v) => !v)}
                                        title={showInstrumentTotals ? "Ocultar el total de cada instrumento" : "Mostrar el total de cada instrumento"}
                                        aria-pressed={showInstrumentTotals}
                                    >
                                        {showInstrumentTotals ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                                        Totales
                                    </Button>
                                )}
                            </div>
                        </div>
                    </TableHead>

                    {!hasRootGroups ? (
                        <ContextMenu>
                            <ContextMenuTrigger asChild disabled={isPeriodClosed || !onAddRootGroup}>
                                <TableHead
                                    rowSpan={effectiveHeaderRowSpan}
                                    className="p-2 text-center select-none bg-muted/15 align-middle border-b border-r border-border"
                                >
                                    <div className="flex items-center justify-center gap-3 px-4">
                                        <EjeIcon className="size-4 shrink-0 text-primary" />
                                        <p className="text-xs text-muted-foreground">Aún no hay ejes de evaluación en este periodo.</p>
                                        {!isPeriodClosed && onAddRootGroup && (
                                            <Button type="button" size="sm" variant="outline" onClick={onAddRootGroup} className="gap-1.5">
                                                <EjeIcon className="size-3.5" />
                                                Crear eje
                                            </Button>
                                        )}
                                    </div>
                                </TableHead>
                            </ContextMenuTrigger>
                            {!isPeriodClosed && onAddRootGroup && (
                                <ContextMenuContent className="w-fit">
                                    <ContextMenuItem
                                        onClick={onAddRootGroup}
                                        className="cursor-pointer gap-2 font-medium"
                                    >
                                        <EjeIcon className="size-3.5" />
                                        <span>Crear eje de evaluación</span>
                                    </ContextMenuItem>
                                </ContextMenuContent>
                            )}
                        </ContextMenu>
                    ) : (
                        rootGroupTree.map(({ rootGroup, totalSpan, allLeaves }) => {
                            const globalWeight = rootGroup.globalWeightPercentage ?? rootGroup.localWeightPercentage ?? rootGroup.weightPercentage ?? 0

                            const rgTheme = getNodeColorTheme(rootGroup.colorHex)
                            return (
                                <ContextMenu key={rootGroup.id}>
                                    <ContextMenuTrigger asChild disabled={isPeriodClosed || rootGroup.id === "orphan-group"}>
                                        <TableHead
                                            colSpan={totalSpan}
                                            className="group/eje relative h-8 overflow-hidden border-b border-r border-border bg-muted px-2 py-1 text-center text-xs font-medium text-foreground select-none"
                                            style={rgTheme.headerBarStyle}
                                        >
                                            <div className="w-full max-w-full overflow-hidden flex items-center justify-center gap-1.5 pl-1 pr-6">
                                                <FullNameTip label={globalWeight > 0 ? `${rootGroup.name} · ${formatPercent(globalWeight)}` : rootGroup.name}>
                                                <div className="flex items-center gap-1.5 min-w-0 truncate cursor-default">
                                                    <span className="truncate min-w-0  text-xs">
                                                        {rootGroup.name}
                                                    </span>
                                                    {globalWeight > 0 ? (
                                                        <span className="shrink-0 font-normal text-muted-foreground tabular-nums">{formatPercent(globalWeight)}</span>
                                                    ) : (
                                                        <span className="shrink-0 font-normal text-warning" title="Define el peso de este eje para calcular su aporte">Sin definir</span>
                                                    )}
                                                </div>
                                                </FullNameTip>

                                                {!isPeriodClosed && rootGroup.id !== "orphan-group" && (
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon-xs"
                                                                className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                                                                title={`Opciones de ${rootGroup.name}`}
                                                                aria-label={`Opciones de ${rootGroup.name}`}
                                                            >
                                                                <MoreHorizontal className="size-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <NodeMenuItems kind="dropdown" actions={ejeActions(rootGroup)} />
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                )}
                                            </div>
                                        </TableHead>
                                    </ContextMenuTrigger>
                                    {!isPeriodClosed && rootGroup.id !== "orphan-group" && (
                                        <ContextMenuContent className="w-fit">
        <NodeMenuItems kind="context" actions={ejeActions(rootGroup)} />
        </ContextMenuContent>
                                    )}
                                </ContextMenu>
                            )
                        })
                    )}

                    {/* Columna Definitiva del Periodo (Suma ponderada de los Ejes de Evaluación) */}
                    {hasRootGroups && (
                        <TableHead
                            rowSpan={effectiveHeaderRowSpan}
                            className="w-20 min-w-[80px] max-w-[80px] p-2 text-center text-xs font-semibold text-foreground align-middle border-b border-r border-border bg-muted/95 select-none"
                            style={{ width: "80px", minWidth: "80px", maxWidth: "80px" }}
                        >
                            <div className="flex flex-col items-center justify-center gap-1">
                                <span className="text-xs font-medium text-foreground">Definitiva</span>

                            </div>
                        </TableHead>
                    )}


                                                </TableRow>

                {/* FILA 2: INSTRUMENTOS DE EVALUACIÓN O ACCIONES DIRECTAS */}
                {hasRootGroups && (
                    <TableRow className="h-8">
                        {rootGroupTree.flatMap(({ rootGroup, subgroups, directLeaves }) => {
                            const cells: React.ReactNode[] = []
                            const rgTheme = getNodeColorTheme(rootGroup.colorHex)

                            if (subgroups.length > 0) {
                                // Instrumentos de evaluación organizados de izquierda a derecha
                                for (const sg of subgroups) {
                                    const sgLocalWeight = sg.subgroup.localWeightPercentage ?? sg.subgroup.weightPercentage ?? 0
                                    const sgGlobalWeight = sg.subgroup.globalWeightPercentage ?? 0

                                    const sgTheme = getNodeColorTheme(sg.subgroup.colorHex)
                                    cells.push(
                                        <ContextMenu key={`sub_${sg.subgroup.id}`}>
                                            <ContextMenuTrigger asChild disabled={isPeriodClosed}>
                                                <TableHead
                                                    colSpan={sg.colSpan}
                                                    className="group/inst relative h-8 overflow-hidden border-b border-r border-border bg-muted/50 px-1 py-0.5 text-center text-xs text-foreground select-none"
                                                >
                                                    <div className="w-full max-w-full overflow-hidden flex items-center justify-center gap-1 pl-1 pr-6">

                                                        <FullNameTip label={`${sg.subgroup.name}${sgLocalWeight > 0 || sgGlobalWeight > 0 ? ` · ${formatPercent(sgLocalWeight)}` : ""}`}>
                                                        <div className="flex items-center gap-1 min-w-0 truncate cursor-default">
                                                            <span className="size-2 shrink-0 rounded-full" style={sgTheme.accentBarStyle} aria-hidden />
                                                            <span className="truncate min-w-0 text-xs ">
                                                                {sg.subgroup.name}
                                                            </span>
                                                            {sgLocalWeight > 0 || sgGlobalWeight > 0 ? (
                                                                <span className="min-w-0 shrink-[100] overflow-hidden text-muted-foreground tabular-nums">{formatPercent(sgLocalWeight)}</span>
                                                            ) : (
                                                                <span className="min-w-0 shrink-[100] overflow-hidden text-warning" title="Define el peso de este instrumento para calcular su aporte">Sin definir</span>
                                                            )}
                                                        </div>
                                                        </FullNameTip>


                                                        {!isPeriodClosed && (
                                                            <DropdownMenu>
                                                                <DropdownMenuTrigger asChild>
                                                                    <Button
                                                                        type="button"
                                                                        variant="ghost"
                                                                        size="icon-xs"
                                                                        className="absolute right-1 top-1/2 -translate-y-1/2 text-muted-foreground"
                                                                        title={`Opciones de ${sg.subgroup.name}`}
                                                                        aria-label={`Opciones de ${sg.subgroup.name}`}
                                                                    >
                                                                        <MoreHorizontal className="size-4" />
                                                                    </Button>
                                                                </DropdownMenuTrigger>
                                                                <DropdownMenuContent align="end">
                                                                    <NodeMenuItems kind="dropdown" actions={instrumentoActions(rootGroup, sg.subgroup)} />
                                                                </DropdownMenuContent>
                                                            </DropdownMenu>
                                                        )}
                                                    </div>
                                                </TableHead>
                                            </ContextMenuTrigger>
                                            {!isPeriodClosed && (
                                                <ContextMenuContent className="w-fit">
        <NodeMenuItems kind="context" actions={instrumentoActions(rootGroup, sg.subgroup)} />
        </ContextMenuContent>
                                            )}
                                        </ContextMenu>
                                    )
                                }

                                // Hojas directas
                                if (directLeaves.length > 0) {
                                    cells.push(
                                        <ContextMenu key={`direct_${rootGroup.id}`}>
                                            <ContextMenuTrigger asChild disabled={isPeriodClosed || !onAddActivityInGroup}>
                                                <TableHead
                                                    colSpan={directLeaves.length}
                                                    className="h-8 max-w-0 overflow-hidden border-b border-r border-border bg-muted/50 px-1 py-0.5 text-center text-xs text-muted-foreground"
                                                >
                                                    <div className="w-full max-w-full overflow-hidden flex items-center justify-center gap-1.5">
                                                        <span className="truncate min-w-0" title="Actividades Directas">
                                                            Actividades ({directLeaves.length})
                                                        </span>
                                                        {!isPeriodClosed && onAddActivityInGroup && (
                                                            <button
                                                                type="button"
                                                                onClick={() => onAddActivityInGroup(rootGroup.id)}
                                                                className="inline-flex cursor-pointer items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs text-primary hover:bg-primary/10"
                                                                title="Añadir actividad directamente a este eje"
                                                            >
                                                                <ActividadIcon className="size-2.5" />
                                                                <span>Actividad</span>
                                                            </button>
                                                        )}
                                                    </div>
                                                </TableHead>
                                            </ContextMenuTrigger>
                                            {!isPeriodClosed && onAddActivityInGroup && (
                                                <ContextMenuContent className="w-fit">
                                                    <ContextMenuItem
                                                        onClick={() => onAddActivityInGroup(rootGroup.id)}
                                                        className="cursor-pointer gap-2"
                                                    >
                                                        <ActividadIcon className="size-3.5" />
                                                        <span>Añadir actividad</span>
                                                    </ContextMenuItem>
                                                </ContextMenuContent>
                                            )}
                                        </ContextMenu>
                                    )
                                }
                            } else {
                                // Eje sin instrumentos (subcomponentes): solo se permite crear instrumento
                                cells.push(
                                    <ContextMenu key={`nosub_${rootGroup.id}`}>
                                        <ContextMenuTrigger asChild disabled={isPeriodClosed}>
                                            <TableHead
                                                rowSpan={directLeaves.length === 0 ? 2 : 1}
                                                colSpan={directLeaves.length || 1}
                                                className="px-2 py-1 text-center select-none bg-muted/15 align-middle border-b border-r border-border"
                                            >
                                                <div className="w-full h-full flex items-center justify-center gap-1.5 px-1">
                                                    {!isPeriodClosed ? (
                                                        <>
                                                            {directLeaves.length > 0 ? (
                                                                <span className="mr-1 hidden text-xs text-muted-foreground sm:inline-block">
                                                                    {directLeaves.length} {directLeaves.length === 1 ? "actividad" : "actividades"}
                                                                </span>
                                                            ) : onAddSubcomponent && (
                                                                <Button
                                                                    type="button"
                                                                    variant="outline"
                                                                    onClick={() => onAddSubcomponent(rootGroup.id)}
                                                                    title={`Crear instrumento de evaluación dentro de ${rootGroup.name}`}
                                                                    className="h-7 w-full truncate text-xs"
                                                                >
                                                                    <InstrumentoIcon className="size-3.5" />
                                                                    <span>Instrumento</span>
                                                                </Button>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="italic text-muted-foreground text-xs">
                                                            {directLeaves.length > 0 ? `${directLeaves.length} actividades` : "Sin instrumentos"}
                                                        </span>
                                                    )}
                                                </div>
                                            </TableHead>
                                        </ContextMenuTrigger>
                                        {!isPeriodClosed && onAddSubcomponent && (
                                            <ContextMenuContent className="w-fit">
                                                <ContextMenuItem
                                                    onClick={() => onAddSubcomponent(rootGroup.id)}
                                                    className="cursor-pointer gap-2 font-medium"
                                                >
                                                    <InstrumentoIcon className="size-3.5 " />
                                                    <span>Añadir instrumento de evaluación</span>
                                                </ContextMenuItem>
                                            </ContextMenuContent>
                                        )}
                                    </ContextMenu>
                                )
                            }

                            // Columna cabecera para el Resumen del Componente (con estilo temático)
                            if (!hiddenSummaryNodeIds.has(rootGroup.id)) {
                                cells.push(
                                    <ContextMenu key={`sub_summary_${rootGroup.id}`}>
                                        <ContextMenuTrigger asChild>
                                            <TableHead
                                                rowSpan={2}
                                                className="w-[72px] min-w-[72px] max-w-[72px] overflow-hidden border-b border-r border-border px-1 text-center align-middle text-xs font-medium select-none"
                                                style={{ ...rgTheme.headerBgStyle, width: "72px", minWidth: "72px", maxWidth: "72px" }}
                                            >
                                                <span style={rgTheme.textStyle}>Aporte</span>
                                            </TableHead>
                                        </ContextMenuTrigger>
                                        <ContextMenuContent className="w-fit">
                                            <ContextMenuItem
                                                onClick={() => toggleHideSummary(rootGroup.id, rootGroup.name)}
                                                className="cursor-pointer gap-2"
                                            >
                                                <EyeOff className="size-3.5 text-muted-foreground" />
                                                <span>Ocultar columna de aportes</span>
                                            </ContextMenuItem>
                                            <ContextMenuSeparator />
                                            <ContextMenuItem
                                                onClick={toggleHideAllSummaries}
                                                className="cursor-pointer gap-2"
                                            >
                                                {areAllSummariesHidden ? (
                                                    <>
                                                        <Eye className="size-3.5 text-primary" />
                                                        <span>Mostrar todos los aportes</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <EyeOff className="size-3.5 text-muted-foreground" />
                                                        <span>Ocultar todos los aportes</span>
                                                    </>
                                                )}
                                            </ContextMenuItem>
                                        </ContextMenuContent>
                                    </ContextMenu>
                                )
                            }

                            return cells
                        })}
                    </TableRow>
                )}

                {/* FILA 3: ACTIVIDADES CALIFICABLES INDIVIDUALES + RESUMEN DE CADA NODO NO-LEAF */}
                {hasRootGroups && (
                    <TableRow className="h-8">
                        {displayColumns.map((col) => {
                            if (col.type === "EmptyGroup") {
                                // Si es un Eje sin instrumentos, su celda ya fue abarcada por Row 2 (rowSpan=2)
                                if (!col.subgroupId) {
                                    return null
                                }

                                const parentTargetId = col.subgroupId
                                return (
                                    <ContextMenu key={col.id}>
                                        <ContextMenuTrigger asChild disabled={isPeriodClosed || !onAddActivityInGroup}>
                                            <TableHead
                                                className="h-8 p-1 text-center select-none overflow-hidden border-b border-r border-border"
                                            >
                                                {!isPeriodClosed && onAddActivityInGroup ? (
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        onClick={() => onAddActivityInGroup(parentTargetId)}
                                                        className="h-full w-full gap-1 overflow-hidden px-1 text-xs font-normal text-muted-foreground hover:text-primary"
                                                        title={`Añadir actividad a ${col.subgroupName || col.rootGroupName}`}
                                                    >
                                                        <ActividadIcon className="size-3 shrink-0" />
                                                        <span className="truncate hidden sm:inline">Act.</span>
                                                    </Button>
                                                ) : (
                                                    <span className="text-xs text-muted-foreground">—</span>
                                                )}
                                            </TableHead>
                                        </ContextMenuTrigger>
                                        {!isPeriodClosed && onAddActivityInGroup && (
                                            <ContextMenuContent className="w-fit">
                                                <ContextMenuItem
                                                    onClick={() => onAddActivityInGroup(parentTargetId)}
                                                    className="cursor-pointer gap-2"
                                                >
                                                    <ActividadIcon className="size-3.5" />
                                                    <span>Añadir actividad</span>
                                                </ContextMenuItem>
                                            </ContextMenuContent>
                                        )}
                                    </ContextMenu>
                                )
                            }

                            // 📊 Cabecera de la columna Subtotal / Resumen del Nodo No-Leaf (Instrumento o Eje)
                            // El subtotal del eje ya ocupa esta fila (rowSpan en la fila 2)
                            if (col.type === "ComponentSummary") return null

                            if (col.type === "SubgroupSummary") {
                                const theme = getNodeColorTheme(col.colorHex)
                                const isSubgroup = col.type === "SubgroupSummary"
                                const targetNodeId = isSubgroup ? col.subgroupId : col.rootGroupId
                                const targetName = isSubgroup ? col.subgroupName : col.rootGroupName
                                return (
                                    <ContextMenu key={col.id}>
                                        <ContextMenuTrigger asChild>
                                            <TableHead
                                                className="h-8 p-0 text-center text-xs select-none overflow-hidden border-b border-r border-border w-[72px] min-w-[72px] max-w-[72px]"
                                                style={{ ...theme.headerBgStyle, width: "72px", minWidth: "72px", maxWidth: "72px" }}
                                            >
                                                <div className="w-full h-full flex flex-col items-center justify-center gap-0.5 cursor-help px-1 hover:brightness-95 transition-colors">
                                                    <div className="flex items-center justify-center gap-0.5">

                                                        <span className="text-xs font-medium leading-none" style={theme.textStyle}>
                                                            Total
                                                        </span>
                                                    </div>

                                                </div>
                                            </TableHead>
                                        </ContextMenuTrigger>
                                        <ContextMenuContent className="w-fit">
                                            <ContextMenuItem
                                                onClick={() => targetNodeId && toggleHideSummary(targetNodeId, targetName || "")}
                                                className="cursor-pointer gap-2"
                                            >
                                                <EyeOff className="size-3.5 text-muted-foreground" />
                                                <span>Ocultar columna de aportes</span>
                                            </ContextMenuItem>
                                            <ContextMenuSeparator />
                                            <ContextMenuItem
                                                onClick={toggleHideAllSummaries}
                                                className="cursor-pointer gap-2"
                                            >
                                                {areAllSummariesHidden ? (
                                                    <>
                                                        <Eye className="size-3.5 text-primary" />
                                                        <span>Mostrar todos los aportes</span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <EyeOff className="size-3.5 text-muted-foreground" />
                                                        <span>Ocultar todos los aportes</span>
                                                    </>
                                                )}
                                            </ContextMenuItem>
                                        </ContextMenuContent>
                                    </ContextMenu>
                                )
                            }

                            const parentGroupId = col.subgroupId || col.rootGroupId

                            return (
                                <ContextMenu key={col.id}>
                                    <ContextMenuTrigger asChild>
                                        <TableHead
                                            className="relative h-8 overflow-hidden border-b border-r border-border p-0 text-left text-xs font-normal select-none"
                                        >

                                            <FullNameTip label={col.dueDate ? `${col.name} · con fecha de entrega` : col.name}>
                                            <button
                                                type="button"
                                                onClick={() => handleOpenActivityDetails(col)}
                                                className={`flex h-full w-full cursor-pointer items-center gap-1 overflow-hidden pl-2 transition-colors hover:bg-muted/80 ${isPeriodClosed ? "pr-2" : "pr-7"}`}
                                            >
                                                <span className="truncate text-xs text-foreground">{col.name}</span>
                                                {col.dueDate && <span className="size-1 shrink-0 rounded-full bg-info" aria-hidden />}
                                            </button>
                                            </FullNameTip>

                                            {!isPeriodClosed && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button
                                                            type="button"
                                                            variant="ghost"
                                                            size="icon-xs"
                                                            className="absolute right-0.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                                                            title={`Opciones de ${col.name}`}
                                                            aria-label={`Opciones de ${col.name}`}
                                                        >
                                                            <MoreHorizontal className="size-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <NodeMenuItems kind="dropdown" actions={actividadActions(col, parentGroupId)} />
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )}
                                        </TableHead>
                                    </ContextMenuTrigger>
                                    <ContextMenuContent className="w-fit">
        <NodeMenuItems kind="context" actions={actividadActions(col, parentGroupId)} />
        </ContextMenuContent>
                                </ContextMenu>
                            )
                        })}
                    </TableRow>
                )}
            </TableHeader>
    )
}
