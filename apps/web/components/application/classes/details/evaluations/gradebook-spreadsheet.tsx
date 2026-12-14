"use client"

import React, { useState, useMemo, useCallback, useRef, useEffect } from "react"
import { ClassGradebookGridResponse, GradebookColumn, GradebookStudent, GradebookCellEntry } from "@/types/gradebook"
import { useRowWindow } from "./use-row-window"
import { GradebookTableHeader } from "./gradebook-table-header"
import { buildColumnTree } from "./gradebook-column-tree"
import { GradebookRow, type RowSelectionInfo } from "./gradebook-row"
import { DEFINITIVE_COL_WIDTH, EMPTY_GRADES, EMPTY_SUMMARIES, MIN_ACTIVITY_COL_WIDTH, MIN_EMPTY_GROUP_WIDTH, NARROW_CONTAINER_PX, STUDENT_COL_COMPACT_WIDTH, STUDENT_COL_WIDTH, VIRTUALIZE_MIN_ROWS, SUMMARY_COL_WIDTH, getNodeColorTheme } from "./gradebook-layout"
import { computeColumnAverages, computeFinalAverage, computeStudentSummaries as calcStudentSummaries, type DisplayCol } from "./gradebook-calculations"
import { ActivityDetailsSheet } from "./dialogs/activity-details-sheet"
import { DeleteEvaluationNodeDialog } from "./dialogs/delete-evaluation-node-dialog"
import { PostDeleteRebalanceDialog } from "./dialogs/post-delete-rebalance-dialog"
import { EditEvaluationGroupDialog } from "./dialogs/edit-evaluation-group-dialog"
import { Button } from "@workspace/ui/components/button"
import { ListEmptyState } from "@/components/application/layouts"
import { AddressBookIcon } from "@/components/application/icons/address-book-icon"
import { ClipboardCheck } from "lucide-react"
import { type NodeAction } from "./gradebook-node-menu"
import { Trash2, Plus, FolderTree, FileText, Pencil, Eye, EyeOff } from "lucide-react"
import { StudentObservationDialog } from "./dialogs/student-observation-dialog"
import { usePeriodObservations } from "@/hooks/evaluations/use-period-observations"
import { usePeriodDescriptors } from "@/hooks/evaluations/use-period-descriptors"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"
import { TableBody, TableFooter, TableRow, TableCell } from "@workspace/ui/components/table"

interface GradebookSpreadsheetProps {
    gridData: ClassGradebookGridResponse
    selectedPeriodId: string // "all" | string
    searchTerm: string
    isEditMode?: boolean
    onRecordGrade: (nodeId: string, studentId: string, score: number | null, isExcused?: boolean, feedback?: string | null) => Promise<any> | void
    onAddActivityInGroup?: (groupId: string, colorHex?: string) => void
    onAddSubcomponent?: (groupId: string) => void
    onAddRootGroup?: () => void
    /** Lleva a la pestaña de estudiantes cuando la clase aún no tiene ninguno. */
    onAddStudents?: () => void
}

/** Fila vacía que ocupa el alto de las filas que no se pintan (virtualización) */
function RowSpacer({ height, colSpan }: { height: number; colSpan: number }) {
    return (
        <tr aria-hidden style={{ height }}>
            <td colSpan={colSpan} style={{ height, padding: 0, border: 0 }} />
        </tr>
    )
}

export function GradebookSpreadsheet({
    gridData,
    selectedPeriodId,
    searchTerm,
    isEditMode = false,
    onRecordGrade,
    onAddActivityInGroup,
    onAddSubcomponent,
    onAddRootGroup,
    onAddStudents,
}: GradebookSpreadsheetProps) {

    // Observaciones y Descriptores del periodo
    const { data: remoteObservations } = usePeriodObservations(
        gridData.classId,
        selectedPeriodId !== "all" ? selectedPeriodId : null
    )
    const { data: periodDescriptors } = usePeriodDescriptors(
        gridData.classId,
        selectedPeriodId !== "all" ? selectedPeriodId : null
    )

    const [observationsMap, setObservationsMap] = useState<Map<string, string>>(new Map())
    const [selectedStudentForObs, setSelectedStudentForObs] = useState<GradebookStudent | null>(null)
    const [isObservationDialogOpen, setIsObservationDialogOpen] = useState(false)

    // Sincronizar observaciones remotas o del gridData
    useEffect(() => {
        const nextMap = new Map<string, string>()
        if (gridData?.students) {
            gridData.students.forEach((s) => {
                const obs = s.observation || s.teacherObservation
                if (obs) nextMap.set(s.id, obs)
            })
        }
        if (remoteObservations && Array.isArray(remoteObservations)) {
            remoteObservations.forEach((o) => {
                if (o.studentId && o.observation) {
                    nextMap.set(o.studentId, o.observation)
                }
            })
        }
        setObservationsMap(nextMap)
    }, [gridData?.students, remoteObservations])

    const handleOpenObservation = useCallback((student: GradebookStudent) => {
        setSelectedStudentForObs(student)
        setIsObservationDialogOpen(true)
    }, [])

    const handleObservationSaved = useCallback((studentId: string, observation: string) => {
        setObservationsMap((prev) => {
            const next = new Map(prev)
            if (observation) {
                next.set(studentId, observation)
            } else {
                next.delete(studentId)
            }
            return next
        })
    }, [])

    const currentPeriodName = useMemo(() => {
        if (selectedPeriodId === "all") return "Todos los periodos"
        const matched = gridData.academicPeriods?.find((p) => p.id === selectedPeriodId)
        return matched?.name || "Periodo Actual"
    }, [gridData.academicPeriods, selectedPeriodId])

    // Posición enfocada por teclado: { studentIndex, colIndex }
    const [focusedPos, setFocusedPos] = useState<{ studentIndex: number; colIndex: number } | null>(null)

    // Rango de selección rectangular multi-celda: { anchor, focus }
    const [selection, setSelection] = useState<{
        anchor: { studentIndex: number; colIndex: number }
        focus: { studentIndex: number; colIndex: number }
    } | null>(null)
    const [isDraggingSelection, setIsDraggingSelection] = useState<boolean>(false)

    useEffect(() => {
        const handleGlobalMouseUp = () => {
            setIsDraggingSelection(false)
        }
        window.addEventListener("mouseup", handleGlobalMouseUp)
        return () => window.removeEventListener("mouseup", handleGlobalMouseUp)
    }, [])

    // Estado para el Drawer lateral de detalles de actividad
    const [selectedActivityForDetails, setSelectedActivityForDetails] = useState<DisplayCol | null>(null)
    const [isDetailsSheetOpen, setIsDetailsSheetOpen] = useState(false)
    const [groupOverrides, setGroupOverrides] = useState<Map<string, { name?: string; colorHex?: string; paletteId?: string }>>(new Map())
    const [editingGroup, setEditingGroup] = useState<GradebookColumn | null>(null)
    const [isEditDialogOpen, setIsEditDialogOpen] = useState<boolean>(false)

    // Nodos no-leaf con columna de resumen/aportes oculta temporalmente por el usuario
    const [hiddenSummaryNodeIds, setHiddenSummaryNodeIds] = useState<Set<string>>(new Set())
    // Los totales por instrumento se muestran solo si el docente los pide (la planilla queda más compacta)
    const [showInstrumentTotals, setShowInstrumentTotals] = useState(false)

    const toggleHideSummary = useCallback((nodeId: string, nodeName?: string) => {
        setHiddenSummaryNodeIds((prev) => {
            const next = new Set(prev)
            const isNowHidden = !next.has(nodeId)
            if (isNowHidden) {
                next.add(nodeId)
                sileo.info({
                    title: "Columna de aportes oculta",
                    description: nodeName
                        ? `Se ocultó la columna de aportes de "${nodeName}".`
                        : "Se ocultó la columna de aportes.",
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
            } else {
                next.delete(nodeId)
                sileo.info({
                    title: "Columna de aportes visible",
                    description: nodeName
                        ? `Se volvió a mostrar la columna de aportes de "${nodeName}".`
                        : "Se volvió a mostrar la columna de aportes.",
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
            }
            return next
        })
    }, [])

    // Filtrar columnas según el periodo seleccionado
    const filteredColumns = useMemo(() => {
        const allCols = gridData.columns || []
        if (selectedPeriodId === "all") {
            return allCols
        }
        return allCols.filter((c) => !c.periodId || c.periodId === selectedPeriodId)
    }, [gridData.columns, selectedPeriodId])

    // Construcción del árbol jerárquico de columnas (Raíz -> Subcomponentes -> Actividades + Columna de Resumen por Componente)
    const { rootGroupTree, displayColumns, hasAnySubgroups } = useMemo(() => {
        return buildColumnTree({
            columns: filteredColumns,
            selectedPeriodId,
            groupOverrides,
            hiddenSummaryNodeIds,
            showInstrumentTotals,
        })
    }, [filteredColumns, selectedPeriodId, groupOverrides, hiddenSummaryNodeIds, showInstrumentTotals])

    const hasRootGroups = rootGroupTree.length > 0

    // Identificadores de todos los nodos que tienen columna de aportes/subtotales
    const allSummaryNodeIds = useMemo(() => {
        const ids: string[] = []
        for (const item of rootGroupTree) {
            ids.push(item.rootGroup.id)
            for (const sg of item.subgroups) {
                ids.push(sg.subgroup.id)
            }
        }
        return ids
    }, [rootGroupTree])

    const areAllSummariesHidden = useMemo(() => {
        if (allSummaryNodeIds.length === 0) return false
        return allSummaryNodeIds.every((id) => hiddenSummaryNodeIds.has(id))
    }, [allSummaryNodeIds, hiddenSummaryNodeIds])

    const toggleHideAllSummaries = useCallback(() => {
        setHiddenSummaryNodeIds((prev) => {
            const next = new Set(prev)
            if (areAllSummariesHidden) {
                for (const id of allSummaryNodeIds) {
                    next.delete(id)
                }
                sileo.info({
                    title: "Columnas de aportes visibles",
                    description: "Se volvieron a mostrar todas las columnas de aportes en la planilla.",
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
            } else {
                for (const id of allSummaryNodeIds) {
                    next.add(id)
                }
                sileo.info({
                    title: "Todas las columnas de aportes ocultas",
                    description: "Se ocultaron todas las columnas de aportes de todos los ejes e instrumentos.",
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
            }
            return next
        })
    }, [allSummaryNodeIds, areAllSummariesHidden])

    // Filtrar estudiantes por búsqueda
    const filteredStudents = useMemo(() => {
        const list = gridData.students || []
        if (!searchTerm.trim()) return list
        const lower = searchTerm.toLowerCase().trim()
        return list.filter(
            (s) =>
                s.fullName.toLowerCase().includes(lower) ||
                s.firstName.toLowerCase().includes(lower) ||
                s.lastName.toLowerCase().includes(lower) ||
                (s.studentCode && s.studentCode.toLowerCase().includes(lower))
        )
    }, [gridData.students, searchTerm])

    // Estado local de notas
    const [localGrades, setLocalGrades] = useState<GradebookCellEntry[]>(gridData.grades || [])
    const [nodeToDelete, setNodeToDelete] = useState<GradebookColumn | null>(null)
    const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false)
    const [rebalanceData, setRebalanceData] = useState<{
        deletedNodeName: string
        parentName?: string
        nodes: GradebookColumn[]
    } | null>(null)
    const [isRebalanceDialogOpen, setIsRebalanceDialogOpen] = useState<boolean>(false)

    React.useEffect(() => {
        setLocalGrades(gridData.grades || [])
    }, [gridData.grades])

    const handleSaveCellGrade = useCallback(
        (nodeId: string, studentId: string, score: number | null, isExcused?: boolean, feedback?: string | null) => {
            setLocalGrades((prev) => {
                const next = [...prev]
                const idx = next.findIndex((g) => g.nodeId === nodeId && g.studentId === studentId)
                const entry: GradebookCellEntry = {
                    nodeId,
                    studentId,
                    score,
                    isExcused: Boolean(isExcused),
                    feedback: feedback || null,
                    updatedAtUtc: new Date().toISOString(),
                }
                if (idx >= 0) {
                    next[idx] = entry
                } else {
                    next.push(entry)
                }
                return next
            })

            onRecordGrade(nodeId, studentId, score, isExcused, feedback)
        },
        [onRecordGrade]
    )

    // Mapa de notas ultra rápido O(1)
    const gradesMap = useMemo(() => {
        const map = new Map<string, GradebookCellEntry>()
        for (const g of localGrades) {
            if (!g) continue
            map.set(`${g.nodeId}_${g.studentId}`, g)
        }
        return map
    }, [localGrades])

    // Comprobar si el periodo seleccionado está cerrado
    const isPeriodClosed = useMemo(() => {
        if (selectedPeriodId === "all") return false
        const currentP = gridData.academicPeriods?.find((p) => p.id === selectedPeriodId)
        return Boolean(currentP?.isClosed)
    }, [selectedPeriodId, gridData.academicPeriods])

    const isReadOnlyMode = isPeriodClosed || !isEditMode

    // 🧮 Cálculo reactivo 100% en Frontend de los subtotales por componente y aporte acumulado
    const computeStudentSummaries = (student: GradebookStudent, studentGrades: Map<string, GradebookCellEntry>) =>
        calcStudentSummaries(student, studentGrades, rootGroupTree)

    // Notas por estudiante. Se conserva la misma referencia mientras las notas de ese estudiante no cambien,
    // así una edición solo invalida la fila editada.
    const studentGradesCacheRef = useRef(new Map<string, Map<string, GradebookCellEntry>>())
    const studentGrades = useMemo(() => {
        const sameEntry = (a: GradebookCellEntry, b: GradebookCellEntry) =>
            a === b || (a.score === b.score && a.isExcused === b.isExcused && (a.feedback ?? null) === (b.feedback ?? null))
        const sameGrades = (a: Map<string, GradebookCellEntry>, b: Map<string, GradebookCellEntry>) => {
            if (a.size !== b.size) return false
            for (const [key, entry] of a) {
                const other = b.get(key)
                if (!other || !sameEntry(entry, other)) return false
            }
            return true
        }

        const buckets = new Map<string, GradebookCellEntry[]>()
        for (const g of localGrades) {
            if (!g || !g.studentId) continue
            const list = buckets.get(g.studentId)
            if (list) list.push(g)
            else buckets.set(g.studentId, [g])
        }

        const previous = studentGradesCacheRef.current
        const next = new Map<string, Map<string, GradebookCellEntry>>()
        for (const student of filteredStudents) {
            const ids = student.studentId && student.studentId !== student.id ? [student.id, student.studentId] : [student.id]
            const current = new Map<string, GradebookCellEntry>()
            for (const id of ids) {
                for (const g of buckets.get(id) ?? []) current.set(`${g.nodeId}_${g.studentId}`, g)
            }
            const old = previous.get(student.id)
            next.set(student.id, old && sameGrades(old, current) ? old : current)
        }
        studentGradesCacheRef.current = next
        return next
    }, [localGrades, filteredStudents])

    // Aportes por estudiante: solo se recalcula quien tenga notas nuevas (o si cambia la estructura de ejes)
    const summariesCacheRef = useRef<{
        tree: unknown
        decimals: number
        byStudent: Map<string, { grades: Map<string, GradebookCellEntry>; summaries: Map<string, number | null> }>
    } | null>(null)
    const studentSummaries = useMemo(() => {
        const decimals = gridData.decimalPlaces ?? 1
        const cache = summariesCacheRef.current
        const valid = cache && cache.tree === rootGroupTree && cache.decimals === decimals
        const byStudent = new Map<string, { grades: Map<string, GradebookCellEntry>; summaries: Map<string, number | null> }>()
        for (const student of filteredStudents) {
            const grades = studentGrades.get(student.id) ?? new Map<string, GradebookCellEntry>()
            const old = valid ? cache.byStudent.get(student.id) : undefined
            byStudent.set(
                student.id,
                old && old.grades === grades ? old : { grades, summaries: computeStudentSummaries(student, grades) }
            )
        }
        summariesCacheRef.current = { tree: rootGroupTree, decimals, byStudent }
        return byStudent
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filteredStudents, rootGroupTree, studentGrades, gridData.decimalPlaces])

    // Mapa combinado (lo usan promedios, pie de tabla y otros consumidores)
    const studentComponentAverages = useMemo(() => {
        const map = new Map<string, number | null>()
        for (const { summaries } of studentSummaries.values()) {
            for (const [key, value] of summaries) map.set(key, value)
        }
        return map
    }, [studentSummaries])


    // Cálculo reactivo 100% en Frontend de la Nota Definitiva del estudiante en tiempo real
    const studentAverages = useMemo(() => {
        const averages = new Map<string, number | null>()
        const decimals = gridData.decimalPlaces ?? 1
        for (const student of filteredStudents) {
            averages.set(student.id, computeFinalAverage(student.id, studentComponentAverages, rootGroupTree, decimals))
        }
        return averages
    }, [filteredStudents, rootGroupTree, studentComponentAverages, gridData.decimalPlaces])

    // Promedios por columna para el pie de tabla
    const columnAverages = useMemo(
        () => computeColumnAverages(displayColumns, filteredStudents, gradesMap, studentComponentAverages, gridData.decimalPlaces ?? 1),
        [displayColumns, filteredStudents, gradesMap, studentComponentAverages, gridData.decimalPlaces]
    )

    // Límites de la selección rectangular activa
    const selectionBounds = useMemo(() => {
        if (!selection) {
            if (focusedPos) {
                return {
                    minRow: focusedPos.studentIndex,
                    maxRow: focusedPos.studentIndex,
                    minCol: focusedPos.colIndex,
                    maxCol: focusedPos.colIndex,
                    isMulti: false,
                }
            }
            return null
        }
        const minRow = Math.min(selection.anchor.studentIndex, selection.focus.studentIndex)
        const maxRow = Math.max(selection.anchor.studentIndex, selection.focus.studentIndex)
        const minCol = Math.min(selection.anchor.colIndex, selection.focus.colIndex)
        const maxCol = Math.max(selection.anchor.colIndex, selection.focus.colIndex)
        const isMulti = minRow !== maxRow || minCol !== maxCol
        return { minRow, maxRow, minCol, maxCol, isMulti }
    }, [selection, focusedPos])

    const handleCellMouseDown = useCallback(
        (studentIndex: number, colIndex: number, e: React.MouseEvent) => {
            if (e.button !== 0) return

            if (e.shiftKey && (selection?.anchor || focusedPos)) {
                const anchor = selection?.anchor ?? focusedPos!
                setSelection({
                    anchor,
                    focus: { studentIndex, colIndex },
                })
                setFocusedPos({ studentIndex, colIndex })
                return
            }

            setSelection({
                anchor: { studentIndex, colIndex },
                focus: { studentIndex, colIndex },
            })
            setFocusedPos({ studentIndex, colIndex })
            setIsDraggingSelection(true)
        },
        [selection, focusedPos]
    )

    const handleCellMouseEnter = useCallback(
        (studentIndex: number, colIndex: number) => {
            if (!isDraggingSelection || !selection) return
            setSelection((prev) => {
                if (!prev) return null
                if (prev.focus.studentIndex === studentIndex && prev.focus.colIndex === colIndex) return prev
                return {
                    anchor: prev.anchor,
                    focus: { studentIndex, colIndex },
                }
            })
        },
        [isDraggingSelection, selection]
    )

    // Navegación por teclado en la cuadrícula (saltando columnas de resumen no editables)
    const handleNavigate = useCallback(
        (studentIndex: number, colIndex: number, direction: "up" | "down" | "left" | "right", isShift = false) => {
            let nextStudent = studentIndex
            let nextCol = colIndex

            if (direction === "up") nextStudent = Math.max(0, studentIndex - 1)
            if (direction === "down") nextStudent = Math.min(filteredStudents.length - 1, studentIndex + 1)

            const isSummary = (colIdx: number) => {
                const t = displayColumns[colIdx]?.type
                return t === "ComponentSummary" || t === "SubgroupSummary"
            }

            if (direction === "left") {
                nextCol = Math.max(0, colIndex - 1)
                if (isSummary(nextCol) && nextCol > 0) {
                    nextCol = nextCol - 1
                }
            }
            if (direction === "right") {
                nextCol = Math.min(displayColumns.length - 1, colIndex + 1)
                if (isSummary(nextCol) && nextCol < displayColumns.length - 1) {
                    nextCol = nextCol + 1
                }
            }

            if (isShift) {
                const currentAnchor = selection?.anchor ?? { studentIndex, colIndex }
                setSelection({
                    anchor: currentAnchor,
                    focus: { studentIndex: nextStudent, colIndex: nextCol },
                })
                setFocusedPos({ studentIndex: nextStudent, colIndex: nextCol })
            } else {
                setSelection({
                    anchor: { studentIndex: nextStudent, colIndex: nextCol },
                    focus: { studentIndex: nextStudent, colIndex: nextCol },
                })
                setFocusedPos({ studentIndex: nextStudent, colIndex: nextCol })
            }
        },
        [filteredStudents.length, displayColumns, selection]
    )

    // Copiar selección al portapapeles en formato TSV compatible con Excel y Google Sheets
    const handleCopySelection = useCallback(() => {
        if (!selectionBounds) return

        const rows: string[] = []
        let copiedCellsCount = 0

        for (let r = selectionBounds.minRow; r <= selectionBounds.maxRow; r++) {
            const student = filteredStudents[r]
            if (!student) continue

            const rowValues: string[] = []
            for (let c = selectionBounds.minCol; c <= selectionBounds.maxCol; c++) {
                const col = displayColumns[c]
                if (!col) continue

                if (col.type !== "Leaf") {
                    rowValues.push("")
                    continue
                }

                const entry =
                    gradesMap.get(`${col.id}_${student.id}`) ||
                    (col.originalCol?.id ? gradesMap.get(`${col.originalCol.id}_${student.id}`) : undefined) ||
                    (student.studentId ? gradesMap.get(`${col.id}_${student.studentId}`) : undefined)

                if (entry?.isExcused) {
                    rowValues.push("EX")
                } else if (entry?.score !== null && entry?.score !== undefined && !isNaN(Number(entry.score))) {
                    rowValues.push(Number(entry.score).toFixed(gridData.decimalPlaces ?? 1))
                } else {
                    // Celda vacía / sin nota: DEBE IR VACÍA (sin número 0)
                    rowValues.push("")
                }
                copiedCellsCount++
            }
            rows.push(rowValues.join("\t"))
        }

        const tsvData = rows.join("\n")
        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(tsvData).then(() => {
                sileo.success({
                    title: "Copiado al portapapeles",
                    description: `${copiedCellsCount} ${copiedCellsCount === 1 ? "celda copiada" : "celdas copiadas"} en formato tabular.`,
                })
            }).catch(() => { })
        }
    }, [selectionBounds, filteredStudents, displayColumns, gradesMap, gridData.decimalPlaces])

    // Limpiar celdas seleccionadas (Delete / Backspace)
    const handleClearSelection = useCallback(() => {
        if (isReadOnlyMode || !selectionBounds) return

        const batchUpdates: GradebookCellEntry[] = []
        let clearedCount = 0

        for (let r = selectionBounds.minRow; r <= selectionBounds.maxRow; r++) {
            const student = filteredStudents[r]
            if (!student) continue

            for (let c = selectionBounds.minCol; c <= selectionBounds.maxCol; c++) {
                const col = displayColumns[c]
                if (!col || col.type !== "Leaf") continue

                batchUpdates.push({
                    nodeId: col.id,
                    studentId: student.id,
                    score: null,
                    isExcused: false,
                    feedback: null,
                    updatedAtUtc: new Date().toISOString(),
                })
                clearedCount++
            }
        }

        if (batchUpdates.length > 0) {
            setLocalGrades((prev) => {
                const next = [...prev]
                for (const update of batchUpdates) {
                    const idx = next.findIndex(
                        (g) => g.nodeId === update.nodeId && g.studentId === update.studentId
                    )
                    if (idx >= 0) {
                        next[idx] = update
                    } else {
                        next.push(update)
                    }
                }
                return next
            })

            batchUpdates.forEach((u) => {
                if (u.studentId) {
                    onRecordGrade(u.nodeId, u.studentId, null, false, null)
                }
            })

            sileo.info({
                title: "Calificaciones eliminadas",
                description: `Se ${clearedCount === 1 ? "limpió 1 celda" : `limpiaron ${clearedCount} celdas`} seleccionadas.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }, [isReadOnlyMode, selectionBounds, filteredStudents, displayColumns, onRecordGrade])

    // Interceptar atajos de teclado en el contenedor de tabla (Ctrl+C y Delete/Backspace)
    const handleContainerKeyDown = useCallback(
        (e: React.KeyboardEvent<HTMLDivElement>) => {
            const target = e.target as HTMLElement
            const isTypingInInput =
                target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)

            // Copiar selección con Ctrl+C / Cmd+C
            if ((e.ctrlKey || e.metaKey) && (e.key === "c" || e.key === "C")) {
                if (!isTypingInInput && selectionBounds) {
                    e.preventDefault()
                    handleCopySelection()
                }
                return
            }

            // Limpiar selección con Delete o Backspace (cuando no se está escribiendo dentro de un input)
            if (!isReadOnlyMode && (e.key === "Delete" || (!isTypingInInput && e.key === "Backspace"))) {
                if (selectionBounds) {
                    e.preventDefault()
                    handleClearSelection()
                }
                return
            }
        },
        [isReadOnlyMode, selectionBounds, handleCopySelection, handleClearSelection]
    )

    const handleDeleteColumn = (col: GradebookColumn) => {
        setNodeToDelete(col)
        setIsDeleteDialogOpen(true)
    }

    const handleOpenActivityDetails = (col: DisplayCol) => {
        if (col.type !== "Leaf") return
        setSelectedActivityForDetails(col)
        setIsDetailsSheetOpen(true)
    }

    const containerRef = useRef<HTMLDivElement>(null)
    const tableContainerRef = useRef<HTMLDivElement>(null)
    const shouldVirtualize = filteredStudents.length >= VIRTUALIZE_MIN_ROWS
    const { window: rowWindow, scrollToRow } = useRowWindow({
        containerRef: tableContainerRef,
        rowCount: filteredStudents.length,
        enabled: shouldVirtualize,
    })

    // Al mover el foco con el teclado, la fila enfocada debe estar pintada y a la vista
    const focusedRowIndex = focusedPos?.studentIndex
    useEffect(() => {
        if (focusedRowIndex !== undefined) scrollToRow(focusedRowIndex)
    }, [focusedRowIndex, scrollToRow])
    const [containerWidth, setContainerWidth] = useState<number>(1200)
    const [domOverflow, setDomOverflow] = useState<boolean>(false)
    const [domScrollWidth, setDomScrollWidth] = useState<number>(0)

    useEffect(() => {
        if (!tableContainerRef.current) return
        const el = tableContainerRef.current
        setContainerWidth(Math.floor(el.clientWidth) || 1200)

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                if (entry.contentRect.width > 0) {
                    setContainerWidth(Math.floor(entry.contentRect.width))
                }
            }
        })
        observer.observe(el)
        return () => observer.disconnect()
    }, [])

    // Observador para detectar de manera reactiva y exacta si la tabla desborda horizontalmente en el DOM
    useEffect(() => {
        if (!tableContainerRef.current) return
        const el = tableContainerRef.current

        const checkOverflow = () => {
            const hasOverflow = el.scrollWidth > el.clientWidth + 2
            setDomOverflow(hasOverflow)
            setDomScrollWidth(el.scrollWidth)
        }

        checkOverflow()

        const observer = new ResizeObserver(() => {
            checkOverflow()
        })
        observer.observe(el)

        return () => observer.disconnect()
    }, [displayColumns, containerWidth])

    // Pegar datos matriciales de Excel / Google Sheets directamente en las celdas de la cuadrícula
    const handlePasteAtCell = useCallback(
        (startStudentIndex: number, startColIndex: number, clipboardText: string) => {
            if (isReadOnlyMode) return

            const rawLines = clipboardText.split(/\r\n|\r|\n/)
            while (rawLines.length > 0 && rawLines[rawLines.length - 1]?.trim() === "") {
                rawLines.pop()
            }
            if (rawLines.length === 0) return

            const matrix = rawLines.map((line) => line.split("\t"))

            let pastedCount = 0
            let outOfRangeCount = 0
            const batchUpdates: GradebookCellEntry[] = []

            // Caso 1: Rango multi-celda seleccionado y se pega un único valor escalar (ej: copiar 1 celda y pegar en 4 seleccionadas)
            if (matrix.length === 1 && matrix[0]?.length === 1 && selectionBounds && selectionBounds.isMulti) {
                const rawCellVal = matrix[0][0] ?? ""
                const clean = rawCellVal.trim().replace(/^["']|["']$/g, "")
                const isBlank = clean === "" || clean === "—" || clean === "-"
                const isExc = clean.toLowerCase() === "ex" || clean.toLowerCase() === "exc"
                const parsedNum = parseFloat(clean.replace(",", "."))
                const isValidNum = !isBlank && !isExc && !isNaN(parsedNum)

                if (!isBlank && !isExc && (!isValidNum || parsedNum < gridData.scaleMin || parsedNum > gridData.scaleMax)) {
                    sileo.error({
                        title: "Calificación fuera de escala",
                        description: `El valor "${clean}" no es válido o está fuera de la escala (${gridData.scaleMin} - ${gridData.scaleMax}).`,
                        fill: "black",
                        styles: {
                            title: "text-white!",
                            description: "text-white/75!",
                        },
                    })
                    return
                }

                for (let r = selectionBounds.minRow; r <= selectionBounds.maxRow; r++) {
                    const student = filteredStudents[r]
                    if (!student) continue

                    for (let c = selectionBounds.minCol; c <= selectionBounds.maxCol; c++) {
                        const col = displayColumns[c]
                        if (!col || col.type !== "Leaf") continue

                        if (isBlank) {
                            batchUpdates.push({
                                nodeId: col.id,
                                studentId: student.id,
                                score: null,
                                isExcused: false,
                                feedback: null,
                                updatedAtUtc: new Date().toISOString(),
                            })
                            pastedCount++
                        } else if (isExc) {
                            batchUpdates.push({
                                nodeId: col.id,
                                studentId: student.id,
                                score: null,
                                isExcused: true,
                                feedback: null,
                                updatedAtUtc: new Date().toISOString(),
                            })
                            pastedCount++
                        } else if (isValidNum) {
                            batchUpdates.push({
                                nodeId: col.id,
                                studentId: student.id,
                                score: parsedNum,
                                isExcused: false,
                                feedback: null,
                                updatedAtUtc: new Date().toISOString(),
                            })
                            pastedCount++
                        }
                    }
                }
            } else {
                // Caso 2: Pegado matricial tabular normal (1xN, Nx1, o NxM)
                // Identificar solo las columnas editables (tipo "Leaf") disponibles a partir de la columna inicial
                const editableColIndices: number[] = []
                for (let c = startColIndex; c < displayColumns.length; c++) {
                    if (displayColumns[c]?.type === "Leaf") {
                        editableColIndices.push(c)
                    }
                }

                if (editableColIndices.length === 0) {
                    sileo.error({
                        title: "Columna no editable",
                        description: "La columna seleccionada no permite registrar calificaciones.",
                        fill: "black",
                        styles: {
                            title: "text-white!",
                            description: "text-white/75!",
                        },
                    })
                    return
                }

                matrix.forEach((rowVals, rOffset) => {
                    const studentIdx = startStudentIndex + rOffset
                    if (studentIdx >= filteredStudents.length) return
                    const student = filteredStudents[studentIdx]
                    if (!student) return

                    rowVals.forEach((rawCellVal, cOffset) => {
                        if (cOffset >= editableColIndices.length) return
                        const colIdx = editableColIndices[cOffset]
                        if (colIdx === undefined) return
                        const col = displayColumns[colIdx]
                        if (!col || col.type !== "Leaf") return

                        const clean = rawCellVal.trim().replace(/^["']|["']$/g, "")
                        if (clean === "" || clean === "—" || clean === "-") {
                            batchUpdates.push({
                                nodeId: col.id,
                                studentId: student.id,
                                score: null,
                                isExcused: false,
                                feedback: null,
                                updatedAtUtc: new Date().toISOString(),
                            })
                            pastedCount++
                            return
                        }

                        if (clean.toLowerCase() === "ex" || clean.toLowerCase() === "exc") {
                            batchUpdates.push({
                                nodeId: col.id,
                                studentId: student.id,
                                score: null,
                                isExcused: true,
                                feedback: null,
                                updatedAtUtc: new Date().toISOString(),
                            })
                            pastedCount++
                            return
                        }

                        const numVal = parseFloat(clean.replace(",", "."))
                        if (!isNaN(numVal)) {
                            if (numVal >= gridData.scaleMin && numVal <= gridData.scaleMax) {
                                batchUpdates.push({
                                    nodeId: col.id,
                                    studentId: student.id,
                                    score: numVal,
                                    isExcused: false,
                                    feedback: null,
                                    updatedAtUtc: new Date().toISOString(),
                                })
                                pastedCount++
                            } else {
                                outOfRangeCount++
                            }
                        }
                    })
                })
            }

            if (batchUpdates.length > 0) {
                setLocalGrades((prev) => {
                    const next = [...prev]
                    for (const update of batchUpdates) {
                        const idx = next.findIndex(
                            (g) => g.nodeId === update.nodeId && g.studentId === update.studentId
                        )
                        if (idx >= 0) {
                            next[idx] = update
                        } else {
                            next.push(update)
                        }
                    }
                    return next
                })

                batchUpdates.forEach((u) => {
                    if (u.studentId) {
                        onRecordGrade(u.nodeId, u.studentId, u.score ?? null, u.isExcused, u.feedback)
                    }
                })

                sileo.success({
                    title: "Notas pegadas desde Excel",
                    description: `Se pegaron ${pastedCount} ${pastedCount === 1 ? "calificación" : "calificaciones"} correctamente.`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
            }

            if (outOfRangeCount > 0) {
                sileo.error({
                    title: "Calificaciones fuera de escala",
                    description: `${outOfRangeCount} ${outOfRangeCount === 1 ? "nota estaba" : "notas estaban"} fuera de la escala (${gridData.scaleMin} - ${gridData.scaleMax}) y no se ${outOfRangeCount === 1 ? "pegó" : "pegaron"}.`,
                    fill: "black",
                    styles: {
                        title: "text-white!",
                        description: "text-white/75!",
                    },
                })
            }
        },
        [isReadOnlyMode, displayColumns, filteredStudents, gridData.scaleMin, gridData.scaleMax, onRecordGrade, selectionBounds]
    )

    // Los rows reciben siempre las mismas funciones; por dentro llaman a la versión más reciente de cada handler
    const latestHandlersRef = useRef({
        focus: (rowIndex: number, colIndex: number) => { void rowIndex; void colIndex },
        mouseDown: handleCellMouseDown,
        mouseEnter: handleCellMouseEnter,
        navigate: handleNavigate,
        paste: handlePasteAtCell,
        save: handleSaveCellGrade,
    })
    useEffect(() => {
        latestHandlersRef.current = {
            focus: (rowIndex, colIndex) => {
                setFocusedPos({ studentIndex: rowIndex, colIndex })
                setSelection({
                    anchor: { studentIndex: rowIndex, colIndex },
                    focus: { studentIndex: rowIndex, colIndex },
                })
            },
            mouseDown: handleCellMouseDown,
            mouseEnter: handleCellMouseEnter,
            navigate: handleNavigate,
            paste: handlePasteAtCell,
            save: handleSaveCellGrade,
        }
    })
    const stableOnCellFocus = useCallback((r: number, c: number) => latestHandlersRef.current.focus(r, c), [])
    const stableOnCellMouseDown = useCallback((r: number, c: number, e: React.MouseEvent) => latestHandlersRef.current.mouseDown(r, c, e), [])
    const stableOnCellMouseEnter = useCallback((r: number, c: number) => latestHandlersRef.current.mouseEnter(r, c), [])
    const stableOnNavigate = useCallback(
        (r: number, c: number, dir: "up" | "down" | "left" | "right", isShift?: boolean) => latestHandlersRef.current.navigate(r, c, dir, isShift),
        []
    )
    const stableOnPaste = useCallback((r: number, c: number, text: string) => latestHandlersRef.current.paste(r, c, text), [])
    const stableOnSaveGrade = useCallback(
        (nodeId: string, studentId: string, score: number | null, isExcused?: boolean, feedback?: string | null) =>
            latestHandlersRef.current.save(nodeId, studentId, score, isExcused, feedback),
        []
    )


    // Interceptar evento paste a nivel de contenedor de tabla cuando una celda o rango está seleccionado
    const handleContainerPaste = useCallback(
        (e: React.ClipboardEvent<HTMLDivElement>) => {
            if (isReadOnlyMode) return
            const target = e.target as HTMLElement
            if (target && target.tagName === "INPUT" && target.getAttribute("type") === "search") {
                return
            }

            const text = e.clipboardData.getData("text")
            if (!text) return

            const startStudentIndex = selectionBounds ? selectionBounds.minRow : (focusedPos?.studentIndex ?? 0)
            const startColIndex = selectionBounds ? selectionBounds.minCol : (focusedPos?.colIndex ?? 0)

            e.preventDefault()
            handlePasteAtCell(startStudentIndex, startColIndex, text)
        },
        [isReadOnlyMode, selectionBounds, focusedPos, handlePasteAtCell]
    )

    // Cálculo dinámico de ancho de columnas:
    // 1. La columna de estudiantes siempre tiene un ancho fijo estricto (260px).
    // 2. Las columnas de notas se ajustan exactamente al espacio disponible restante en el contenedor.
    // 3. Si el número de actividades hace que cada una baje de su ancho mínimo, se activa el scroll horizontal.
    // La estructura solo se edita fuera del modo de ingreso de valoraciones y con el periodo abierto
    const isStructureLocked = isPeriodClosed || isEditMode
    const studentColWidth = containerWidth < NARROW_CONTAINER_PX ? STUDENT_COL_COMPACT_WIDTH : STUDENT_COL_WIDTH
    const { columnWidths, totalTableWidth, hasHorizontalOverflow } = useMemo(() => {
        const map = new Map<string, number>()
        const summaryCols = displayColumns.filter(
            (c) => c.type === "ComponentSummary" || c.type === "SubgroupSummary"
        )
        const activityCols = displayColumns.filter(
            (c) => c.type !== "ComponentSummary" && c.type !== "SubgroupSummary"
        )

        // Ancho total de columnas con tamaño fijo (estudiantes + definitivas + observaciones + aportes visibles)
        const fixedColsWidth =
            studentColWidth +
            summaryCols.length * SUMMARY_COL_WIDTH +
            (hasRootGroups ? DEFINITIVE_COL_WIDTH : 0) +
            0

        summaryCols.forEach((col) => {
            map.set(col.id, SUMMARY_COL_WIDTH)
        })

        const availableForActivities = Math.max(0, containerWidth - fixedColsWidth)
        const minOf = (col: DisplayCol) => (col.type === "EmptyGroup" ? MIN_EMPTY_GROUP_WIDTH : MIN_ACTIVITY_COL_WIDTH)
        const minActivitiesWidth = activityCols.reduce((sum, col) => sum + minOf(col), 0)
        const overflow = minActivitiesWidth > availableForActivities

        // Reparto equitativo: todo el espacio disponible se divide en partes iguales entre las columnas de actividad
        // (respetando el mínimo de cada una). Si no caben, se usa el mínimo y aparece scroll horizontal.
        const share = activityCols.length > 0 && !overflow ? Math.floor(availableForActivities / activityCols.length) : 0
        activityCols.forEach((col) => {
            map.set(col.id, overflow ? minOf(col) : Math.max(minOf(col), share))
        })

        // Ancho total sin doble conteo:
        let totalCalculatedWidth =
            studentColWidth +
            (hasRootGroups ? DEFINITIVE_COL_WIDTH : 0) +
            0

        displayColumns.forEach((col) => {
            totalCalculatedWidth += map.get(col.id) ?? MIN_ACTIVITY_COL_WIDTH
        })

        return {
            columnWidths: map,
            totalTableWidth: overflow ? totalCalculatedWidth : containerWidth,
            hasHorizontalOverflow: overflow,
        }
    }, [displayColumns, containerWidth, hasRootGroups, studentColWidth])


    // Acciones de los menús de columna (una definición para "⋯" y clic derecho)
    const summaryActions = (node: GradebookColumn): NodeAction[] => [
        {
            key: "toggle-summary",
            group: 1,
            icon: hiddenSummaryNodeIds.has(node.id) ? Eye : EyeOff,
            label: hiddenSummaryNodeIds.has(node.id) ? "Mostrar columna de aportes" : "Ocultar columna de aportes",
            onSelect: () => toggleHideSummary(node.id, node.name),
        },
        {
            key: "toggle-all-summaries",
            group: 1,
            icon: areAllSummariesHidden ? Eye : EyeOff,
            label: areAllSummariesHidden ? "Mostrar todos los aportes" : "Ocultar todos los aportes",
            onSelect: toggleHideAllSummaries,
        },
    ]

    const editAction = (node: GradebookColumn, label: string): NodeAction => ({
        key: "edit",
        group: 0,
        icon: Pencil,
        label,
        onSelect: () => {
            setEditingGroup(node)
            setIsEditDialogOpen(true)
        },
    })

    const ejeActions = (rootGroup: GradebookColumn): NodeAction[] => [
        ...(onAddSubcomponent ? [{ key: "add-instrumento", group: 0, icon: Plus, label: "Agregar instrumento", onSelect: () => onAddSubcomponent(rootGroup.id) }] : []),
        ...(onAddRootGroup ? [{ key: "add-eje", group: 0, icon: FolderTree, label: "Agregar otro eje", onSelect: onAddRootGroup }] : []),
        { ...editAction(rootGroup, "Editar eje de evaluación"), group: 1 },
        ...summaryActions(rootGroup).map((a) => ({ ...a, group: 2 })),
        { key: "delete", group: 3, icon: Trash2, label: "Eliminar eje de evaluación", destructive: true, onSelect: () => handleDeleteColumn(rootGroup) },
    ]

    const instrumentoActions = (rootGroup: GradebookColumn, subgroup: GradebookColumn): NodeAction[] => [
        ...(onAddActivityInGroup ? [{ key: "add-actividad", group: 0, icon: Plus, label: "Agregar actividad", onSelect: () => onAddActivityInGroup(subgroup.id, subgroup.colorHex || getNodeColorTheme(subgroup.colorHex).hex) }] : []),
        ...(onAddSubcomponent ? [{ key: "add-instrumento", group: 0, icon: ClipboardCheck, label: "Agregar otro instrumento al eje", onSelect: () => onAddSubcomponent(rootGroup.id) }] : []),
        { ...editAction(subgroup, "Editar instrumento de evaluación"), group: 1 },
        ...summaryActions(subgroup).map((a) => ({ ...a, group: 2 })),
        { key: "delete", group: 3, icon: Trash2, label: "Eliminar instrumento de evaluación", destructive: true, onSelect: () => handleDeleteColumn(subgroup) },
    ]

    const actividadActions = (col: DisplayCol, parentGroupId?: string | null): NodeAction[] => [
        { key: "details", group: 0, icon: FileText, label: "Ver detalles y notas", onSelect: () => handleOpenActivityDetails(col) },
        ...(!isPeriodClosed && onAddActivityInGroup && parentGroupId ? [{ key: "add-actividad", group: 1, icon: Plus, label: "Añadir actividad", onSelect: () => onAddActivityInGroup(parentGroupId) }] : []),
        ...(!isPeriodClosed && col.originalCol ? [{ key: "delete", group: 2, icon: Trash2, label: "Eliminar actividad", destructive: true, onSelect: () => handleDeleteColumn(col.originalCol!) }] : []),
    ]

    const headerRowSpan = 3
    const effectiveHeaderRowSpan = hasRootGroups ? headerRowSpan : 1

    // La cabecera es la parte más costosa del render (cientos de menús y celdas): se reutiliza mientras no cambie su contenido.
    // Si agregas aquí algo que dependa de estado o props nuevos, inclúyelo en la lista de dependencias.
    const headerNode = useMemo(
        () => (
            <GradebookTableHeader
                rootGroupTree={rootGroupTree}
                displayColumns={displayColumns}
                hasRootGroups={hasRootGroups}
                hasAnySubgroups={hasAnySubgroups}
                effectiveHeaderRowSpan={effectiveHeaderRowSpan}
                isPeriodClosed={isStructureLocked}
                filteredStudents={filteredStudents}
                hiddenSummaryNodeIds={hiddenSummaryNodeIds}
                areAllSummariesHidden={areAllSummariesHidden}
                showInstrumentTotals={showInstrumentTotals}
                setShowInstrumentTotals={setShowInstrumentTotals}
                toggleHideAllSummaries={toggleHideAllSummaries}
                toggleHideSummary={toggleHideSummary}
                handleOpenActivityDetails={handleOpenActivityDetails}
                ejeActions={ejeActions}
                instrumentoActions={instrumentoActions}
                actividadActions={actividadActions}
                onAddActivityInGroup={onAddActivityInGroup}
                onAddSubcomponent={onAddSubcomponent}
                onAddRootGroup={onAddRootGroup}
            />
        ),
        // Las funciones que construyen acciones se recrean en cada render; se omiten a propósito
        // para que la cabecera solo se repinte cuando cambian los datos que realmente muestra.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [
            rootGroupTree,
            displayColumns,
            hasRootGroups,
            hasAnySubgroups,
            effectiveHeaderRowSpan,
            isPeriodClosed,
            isStructureLocked,
            selectedPeriodId,
            filteredStudents.length,
            hiddenSummaryNodeIds,
            areAllSummariesHidden,
            showInstrumentTotals,
            columnAverages,
            onAddRootGroup,
            onAddSubcomponent,
            onAddActivityInGroup,
        ]
    )


    return (

        <div
            ref={containerRef}
            className="mx-3 w-auto overflow-hidden rounded-lg border border-border bg-card shadow-xs flex flex-col relative"
        >
            <div
                ref={tableContainerRef}
                tabIndex={0}
                style={shouldVirtualize ? { overflowAnchor: "none" } : undefined}
                onPaste={handleContainerPaste}
                onKeyDown={handleContainerKeyDown}
                className={cn(
                    "overflow-x-auto overflow-y-auto relative max-h-[calc(100vh-280px)] outline-none [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2.5 [&::-webkit-scrollbar]:h-2.5 [&::-webkit-scrollbar-track]:bg-muted/20 [&::-webkit-scrollbar-thumb]:bg-muted-foreground/40 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-muted-foreground/70",
                    isDraggingSelection && "select-none"
                )}
            >
                <table
                    data-slot="table"
                    style={{
                        ["--student-col" as string]: `${studentColWidth}px`,
                        width: hasHorizontalOverflow ? `${totalTableWidth}px` : "100%",
                        minWidth: hasHorizontalOverflow ? `${totalTableWidth}px` : "100%",
                    }}
                    className="w-full caption-bottom text-sm table-fixed border-separate border-spacing-0"
                >
                    <colgroup>
                        <col
                            style={{ width: "var(--student-col)", minWidth: "var(--student-col)", maxWidth: "var(--student-col)" }}
                        />
                        {displayColumns.length === 0 ? (
                            <col />
                        ) : (
                            displayColumns.map((col) => {
                                const isSummary = col.type === "ComponentSummary" || col.type === "SubgroupSummary"
                                const colW = columnWidths.get(col.id) ?? (isSummary ? SUMMARY_COL_WIDTH : MIN_ACTIVITY_COL_WIDTH)
                                return (
                                    <col
                                        key={`col_${col.id}`}
                                        style={{
                                            width: `${colW}px`,
                                            minWidth: `${colW}px`,
                                        }}
                                    />
                                )
                            })
                        )}
                        {hasRootGroups && (
                            <col
                                className="w-20 min-w-[80px] max-w-[80px]"
                                style={{ width: `${DEFINITIVE_COL_WIDTH}px`, minWidth: `${DEFINITIVE_COL_WIDTH}px`, maxWidth: `${DEFINITIVE_COL_WIDTH}px` }}
                            />
                        )}
                                            </colgroup>

                    {/* CABECERA MULTINIVEL */}
                    {headerNode}

                    {/* CUERPO DE LA TABLA (FILAS MEMOIZADAS CON ANCHO COMPACTO) */}
                    <TableBody>
                        {filteredStudents.length === 0 ? (
                            <TableRow>
                                <TableCell
                                    colSpan={1 + displayColumns.length + (hasRootGroups ? 1 : 0)}
                                    className="whitespace-normal border-b border-r border-border p-0 text-center"
                                >
                                    {(gridData.students?.length ?? 0) === 0 ? (
                                        <ListEmptyState
                                            illustration={<AddressBookIcon />}
                                            title="Aún no hay estudiantes en esta clase"
                                            description="Cuando los agregues, aquí podrás registrar sus valoraciones."
                                            className="rounded-none border-0 py-10"
                                            action={
                                                onAddStudents && (
                                                    <Button className="h-10 px-5 text-sm" onClick={onAddStudents}>
                                                        Agregar estudiantes
                                                    </Button>
                                                )
                                            }
                                        />
                                    ) : (
                                        <p className="text-xs text-muted-foreground">Ningún estudiante coincide con la búsqueda.</p>
                                    )}
                                </TableCell>
                            </TableRow>
                        ) : (
                            <>
                            {rowWindow.topPad > 0 && <RowSpacer height={rowWindow.topPad} colSpan={1 + displayColumns.length + (hasRootGroups ? 1 : 0)} />}
                            {filteredStudents.slice(rowWindow.start, rowWindow.end).map((student, windowIdx) => {
                                const sIdx = rowWindow.start + windowIdx
                                const finalAvg = studentAverages.get(student.id) ?? null
                                const focusedColIndex =
                                    focusedPos?.studentIndex === sIdx ? focusedPos.colIndex : null

                                const isRowInSelection = Boolean(
                                    selectionBounds &&
                                    sIdx >= selectionBounds.minRow &&
                                    sIdx <= selectionBounds.maxRow
                                )

                                const rowSelection: RowSelectionInfo | null = isRowInSelection && selectionBounds
                                    ? {
                                        minCol: selectionBounds.minCol,
                                        maxCol: selectionBounds.maxCol,
                                        isTopRow: sIdx === selectionBounds.minRow,
                                        isBottomRow: sIdx === selectionBounds.maxRow,
                                        isMulti: selectionBounds.isMulti,
                                    }
                                    : null

                                return (
                                    <GradebookRow
                                        key={student.id || sIdx}
                                        student={student}
                                        index={sIdx + 1}
                                        displayColumns={displayColumns}
                                        grades={studentSummaries.get(student.id)?.grades ?? EMPTY_GRADES}
                                        summaries={studentSummaries.get(student.id)?.summaries ?? EMPTY_SUMMARIES}
                                        finalAverage={finalAvg}
                                        scaleMin={gridData.scaleMin}
                                        scaleMax={gridData.scaleMax}
                                        passingScore={gridData.passingScore ?? 3.0}
                                        decimalPlaces={gridData.decimalPlaces ?? 1}
                                        isReadOnly={isReadOnlyMode}
                                        focusedColIndex={focusedColIndex}
                                        selectionInfo={rowSelection}
                                        hasRootGroups={hasRootGroups}
                                        observation={observationsMap.get(student.id) || student.observation || student.teacherObservation || null}
                                        onOpenObservation={handleOpenObservation}
                                        onCellFocus={stableOnCellFocus}
                                        onCellMouseDown={stableOnCellMouseDown}
                                        onCellMouseEnter={stableOnCellMouseEnter}
                                        onNavigate={stableOnNavigate}
                                        onSaveGrade={stableOnSaveGrade}
                                        onPasteAtCell={stableOnPaste}
                                    />
                                )
                            })}
                            {rowWindow.bottomPad > 0 && <RowSpacer height={rowWindow.bottomPad} colSpan={1 + displayColumns.length + (hasRootGroups ? 1 : 0)} />}
                            </>
                        )}
                    </TableBody>

                    {/* PIE DE TABLA: PROMEDIOS GENERALES POR ACTIVIDAD Y COMPONENTE */}
                    <TableFooter className="sticky bottom-0 z-20 bg-muted text-xs">
                        <tr className="h-9">
                            <td
                                className="sticky left-0 z-30 p-2.5 text-xs  text-foreground bg-muted border-t border-r border-border overflow-hidden"
                                style={{ width: "var(--student-col)", minWidth: "var(--student-col)", maxWidth: "var(--student-col)" }}
                            >
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-medium">Promedio del Grupo</span>
                                    {!hasRootGroups && (
                                        <span className="text-primary font-medium">
                                            {(() => {
                                                const validAvgs = Array.from(studentAverages.values()).filter(
                                                    (v): v is number => v !== null
                                                )
                                                if (validAvgs.length === 0) return "—"
                                                const total = validAvgs.reduce((a, b) => a + b, 0)
                                                return (total / validAvgs.length).toFixed(gridData.decimalPlaces ?? 1)
                                            })()}
                                        </span>
                                    )}
                                </div>
                            </td>

                            {displayColumns.length === 0 ? (
                                <td
                                    key="empty_footer_single_cell"
                                    className="h-9 p-0 text-center text-xs text-muted-foreground/60 border-t border-r border-border"
                                >
                                    —
                                </td>
                            ) : (
                                displayColumns.map((col) => {
                                    if (col.type === "EmptyGroup") {
                                        return (
                                            <td
                                                key={`avg_${col.id}`}
                                                className="h-9 p-0 text-center text-xs text-muted-foreground overflow-hidden border-t border-r border-border"
                                            >
                                                —
                                            </td>
                                        )
                                    }

                                    if (col.type === "ComponentSummary" || col.type === "SubgroupSummary") {
                                        const avg = columnAverages.get(col.id)
                                        const theme = getNodeColorTheme(col.colorHex)
                                        const isSubgroup = col.type === "SubgroupSummary"
                                        return (
                                            <td
                                                key={`avg_${col.id}`}
                                                className="w-[72px] min-w-[72px] max-w-[72px] h-9 p-0 text-center text-xs  overflow-hidden border-t border-r border-border"
                                                style={{ ...theme.footerBgStyle, width: "72px", minWidth: "72px", maxWidth: "72px" }}
                                                title={
                                                    isSubgroup
                                                        ? `Aporte ponderado promedio del grupo en ${col.subgroupName}: ${avg !== null && avg !== undefined ? avg.toFixed(gridData.decimalPlaces ?? 1) : "—"}`
                                                        : `Promedio ponderado del grupo en ${col.rootGroupName}: ${avg !== null && avg !== undefined ? avg.toFixed(gridData.decimalPlaces ?? 1) : "—"}`
                                                }
                                            >
                                                <span style={theme.textStyle}>
                                                    {avg !== null && avg !== undefined ? avg.toFixed(gridData.decimalPlaces ?? 1) : "—"}
                                                </span>
                                            </td>
                                        )
                                    }

                                    const avg = columnAverages.get(col.id)
                                    return (
                                        <td
                                            key={`avg_${col.id}`}
                                            className="h-9 p-0 text-center text-xs  text-foreground overflow-hidden border-t border-r border-border"
                                        >
                                            {avg !== null && avg !== undefined ? avg.toFixed(gridData.decimalPlaces ?? 1) : "—"}
                                        </td>
                                    )
                                })
                            )}

                            {/* Celda de promedio para la columna Definitiva */}
                            {hasRootGroups && (
                                <td
                                    key="avg_definitiva_footer"
                                    className="w-20 min-w-[80px] max-w-[80px] h-9 p-0 text-center text-xs overflow-hidden border-t border-r border-border bg-muted/40"
                                    style={{ width: "80px", minWidth: "80px", maxWidth: "80px" }}
                                    title="Promedio de notas definitivas del grupo"
                                >
                                    <span className="text-xs font-semibold text-primary tabular-nums">
                                        {(() => {
                                            const validAvgs = Array.from(studentAverages.values()).filter(
                                                (v): v is number => v !== null && !isNaN(v)
                                            )
                                            if (validAvgs.length === 0) return "—"
                                            const total = validAvgs.reduce((a, b) => a + b, 0)
                                            return (total / validAvgs.length).toFixed(gridData.decimalPlaces ?? 1)
                                        })()}
                                    </span>
                                </td>
                            )}

                                                    </tr>
                    </TableFooter>
                </table>
            </div>

            {/* Modal de Observaciones del Estudiante */}
            <StudentObservationDialog
                open={isObservationDialogOpen}
                onOpenChange={setIsObservationDialogOpen}
                classId={gridData.classId}
                periodId={selectedPeriodId !== "all" ? selectedPeriodId : null}
                periodName={currentPeriodName}
                student={selectedStudentForObs}
                studentsList={filteredStudents}
                onSelectStudent={(s) => setSelectedStudentForObs(s)}
                definitiveScore={selectedStudentForObs ? studentAverages.get(selectedStudentForObs.id) : null}
                decimalPlaces={gridData.decimalPlaces ?? 1}
                performanceLevels={gridData.performanceLevels || []}
                descriptors={periodDescriptors || []}
                initialObservation={selectedStudentForObs ? observationsMap.get(selectedStudentForObs.id) : null}
                onObservationSaved={handleObservationSaved}
            />

            {/* MODAL DE EDICIÓN DEL COMPONENTE / SUBCOMPONENTE (PALETA LENIO) */}
            <EditEvaluationGroupDialog
                open={isEditDialogOpen}
                onOpenChange={setIsEditDialogOpen}
                group={editingGroup}
                activities={gridData.columns?.filter((c) => c.type === "Leaf") || []}
                schemeId={gridData.schemeId || undefined}
                classId={gridData.classId || undefined}
                onSave={(updated) => {
                    setGroupOverrides((prev) => {
                        const next = new Map(prev)
                        next.set(updated.id, {
                            name: updated.name,
                            colorHex: updated.colorHex,
                            paletteId: updated.paletteId,
                        })
                        return next
                    })
                }}
            />

            {/* DRAWER LATERAL DE DETALLES DE ACTIVIDAD */}
            <ActivityDetailsSheet
                open={isDetailsSheetOpen}
                onOpenChange={setIsDetailsSheetOpen}
                classId={gridData.classId}
                schemeId={gridData.schemeId}
                activity={selectedActivityForDetails}
                students={gridData.students || []}
                gradesMap={gradesMap}
                passingScore={gridData.passingScore ?? 3.0}
                scaleMin={gridData.scaleMin ?? 1.0}
                scaleMax={gridData.scaleMax ?? 5.0}
                decimalPlaces={gridData.decimalPlaces ?? 1}
                onDeleteRequest={(col) => {
                    setIsDetailsSheetOpen(false)
                    handleDeleteColumn(col)
                }}
            />

            {/* MODAL DE CONFIRMACIÓN AL ELIMINAR */}
            <DeleteEvaluationNodeDialog
                open={isDeleteDialogOpen}
                onOpenChange={setIsDeleteDialogOpen}
                classId={gridData.classId}
                schemeId={gridData.schemeId || ""}
                nodeToDelete={nodeToDelete}
                allColumns={gridData.columns || []}
                onDeleteSuccess={(deleted, siblings) => {
                    // El rebalanceo porcentual sólo aplica a nodos no-leaf (Ejes o Instrumentos)
                    const isNonLeaf = deleted.type === "Group" || deleted.type !== "Leaf"
                    if (!isNonLeaf) return

                    const parentCol = gridData.columns?.find((c) => c.id === deleted.parentId)
                    setRebalanceData({
                        deletedNodeName: deleted.name,
                        parentName: parentCol?.name,
                        nodes: siblings,
                    })
                    setIsRebalanceDialogOpen(true)
                }}
            />

            {/* MODAL INMEDIATO DE REAJUSTE DE PESOS TRAS ELIMINAR */}
            {rebalanceData && (
                <PostDeleteRebalanceDialog
                    open={isRebalanceDialogOpen}
                    onOpenChange={setIsRebalanceDialogOpen}
                    classId={gridData.classId}
                    schemeId={gridData.schemeId || ""}
                    deletedNodeName={rebalanceData.deletedNodeName}
                    parentName={rebalanceData.parentName}
                    nodes={rebalanceData.nodes}
                />
            )}
        </div>

    )
}
