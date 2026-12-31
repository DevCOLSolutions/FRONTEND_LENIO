"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useState, useMemo, useCallback, useEffect } from "react"
import dynamic from "next/dynamic"
import { Clase } from "@/types/classes"
import { AcademicPeriodDto, SiblingWeightAdjustmentDto } from "@/types/gradebook"
import { useGradebookGrid } from "@/hooks/evaluations/use-gradebook-grid"
import { useAnnualGradebook } from "@/hooks/evaluations/use-annual-gradebook"
import { useBulkRecordGrades } from "@/hooks/evaluations/use-bulk-record-grades"
import { useCreateEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useClassEvaluationSchemes, useCloneEvaluationScheme, useDeleteClassScheme } from "@/hooks/evaluations/use-evaluation-schemes"
import { useQueryClient } from "@tanstack/react-query"
import { ApiError, getApiErrorMessage } from "@/lib/api"
import { useEvaluationTemplateMutations, useEvaluationTemplates } from "@/hooks/evaluations/use-evaluation-templates"
import { matchesSavedStructure, structureOrigin } from "@/lib/evaluation-structure"
import { GradebookToolbar } from "./gradebook-toolbar"
import { GradebookSpreadsheet } from "./gradebook-spreadsheet"
import { GradebookEmptyState, GradebookNoStudentsState } from "./gradebook-empty-state"

const AnnualGradebookSpreadsheet = dynamic(
    () => import("./annual-gradebook-spreadsheet").then((m) => m.AnnualGradebookSpreadsheet),
    { ssr: false }
)
const CreateEvaluationSchemeDialog = dynamic(
    () => import("./dialogs/create-evaluation-scheme-dialog").then((m) => m.CreateEvaluationSchemeDialog),
    { ssr: false }
)
const CreateEvaluationGroupDialog = dynamic(
    () => import("./dialogs/create-evaluation-group-dialog").then((m) => m.CreateEvaluationGroupDialog),
    { ssr: false }
)
const AddEvaluationActivityDialog = dynamic(
    () => import("./dialogs/add-evaluation-activity-dialog").then((m) => m.AddEvaluationActivityDialog),
    { ssr: false }
)
const ClosePeriodDialog = dynamic(
    () => import("./dialogs/close-period-dialog").then((m) => m.ClosePeriodDialog),
    { ssr: false }
)
const ConsolidatedPeriodDialog = dynamic(
    () => import("./dialogs/consolidated-period-dialog").then((m) => m.ConsolidatedPeriodDialog),
    { ssr: false }
)
const UseStructureDialog = dynamic(
    () => import("./dialogs/use-structure-dialog").then((m) => m.UseStructureDialog),
    { ssr: false }
)
const SaveStructureDialog = dynamic(
    () => import("./dialogs/save-structure-dialog").then((m) => m.SaveStructureDialog),
    { ssr: false }
)
const GradingStructureWizard = dynamic(
    () => import("./dialogs/grading-structure-wizard/grading-structure-wizard").then((m) => m.GradingStructureWizard),
    { ssr: false }
)
const ReopenPeriodDialog = dynamic(() => import("./dialogs/reopen-period-dialog").then((m) => m.ReopenPeriodDialog), { ssr: false })
const GradeHistorySheet = dynamic(() => import("./dialogs/grade-history-sheet").then((m) => m.GradeHistorySheet), { ssr: false })
const PeriodDescriptorsDialog = dynamic(
    () => import("./dialogs/period-descriptors-dialog").then((m) => m.PeriodDescriptorsDialog),
    { ssr: false }
)
import { Copy, BookTemplate, Undo2, PencilLine, Trash2 } from "lucide-react"
import { EjeIcon } from "./evaluation-icons"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { usePeriodHistory, useReopeningWay } from "@/hooks/evaluations/use-period-reopenings"
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes"
import { lastEventOf, reopeningNote } from "@/lib/period-history"
import { ReasonDialog } from "@/components/application/reason-dialog"
import UnsavedChangesDialog from "@/components/application/builderTemplates/builder/unsaved-changes-dialog"
import { notify } from "@/store/alert-store"
import { findCurrentAcademicPeriod, isPeriodActiveDate } from "@/lib/academic-periods"
import { useRouter } from "next/navigation"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { AcademicPeriodOption } from "../students/class-students-filters"

interface ClassEvaluationsContainerProps {
    clase: Clase
}

export function ClassEvaluationsContainer({ clase }: ClassEvaluationsContainerProps) {
    const classId = clase.id || clase.nanoId

    // Estados de filtros y búsqueda
    const [selectedPeriodId, setSelectedPeriodId] = useState<string>("")
    const [searchTerm, setSearchTerm] = useState<string>("")
    const { data: students, isLoading: isLoadingStudents } = useEstudiantes(classId, selectedPeriodId)

    // Estado del modo lectura vs ingreso de calificaciones
    const [isEditMode, setIsEditMode] = useState<boolean>(false)
    const [pendingGrades, setPendingGrades] = useState<
        Map<string, { nodeId: string; studentId: string; score: number | null; isExcused?: boolean; feedback?: string | null }>
    >(new Map())

    // Consultas React Query parametrizadas por clase y periodo
    const { data: gradingSetup } = useClassGradingSetup(classId)
    const { data: allSchemes = [] } = useClassEvaluationSchemes(classId)
    const { data: gridData, isLoading, isError, error } = useGradebookGrid(classId, selectedPeriodId)

    const bulkRecordGrades = useBulkRecordGrades()
    const createNode = useCreateEvaluationNode(classId)
    const cloneScheme = useCloneEvaluationScheme(classId)

    // Modales y diálogos separados
    const [isCreateSchemeOpen, setIsCreateSchemeOpen] = useState(false)
    const [isAddActivityOpen, setIsAddActivityOpen] = useState(false)
    const [addActivityParentId, setAddActivityParentId] = useState<string | null>(null)
    const [addActivityParentColor, setAddActivityParentColor] = useState<string | null>(null)
    const [isAddGroupOpen, setIsAddGroupOpen] = useState(false)
    const [addGroupParentId, setAddGroupParentId] = useState<string | null>(null)

    const [isClosePeriodOpen, setIsClosePeriodOpen] = useState(false)
    const [isReopenOpen, setIsReopenOpen] = useState(false)
    const [isDeleteStructureOpen, setIsDeleteStructureOpen] = useState(false)
    const deleteScheme = useDeleteClassScheme()
    const [isConsolidatedOpen, setIsConsolidatedOpen] = useState(false)
    const [isDescriptorsOpen, setIsDescriptorsOpen] = useState(false)
    const [isWizardOpen, setIsWizardOpen] = useState(false)
    const [isHistoryOpen, setIsHistoryOpen] = useState(false)
    const isInstitutional = useIsInstitutionalWorkspace()
    const isReadOnly = clase.canEdit === false
    // Es la clase de otro docente: rectoría, coordinación o administración corrigen, pero dicen por qué.
    const needsReason = clase.gradesNeedReason === true
    const [isAskingReason, setIsAskingReason] = useState(false)
    const reopeningWay = useReopeningWay(!isReadOnly)
    const { data: periodHistory } = usePeriodHistory(classId)
    const unsaved = useUnsavedChanges(pendingGrades.size > 0)
    const [isUseStructureOpen, setIsUseStructureOpen] = useState(false)
    const [isSaveStructureOpen, setIsSaveStructureOpen] = useState(false)
    // Estructuras que se guardaron como plantilla en esta sesión (el servidor no enlaza la estructura de la clase con la plantilla creada).
    const [savedAsTemplateIds, setSavedAsTemplateIds] = useState<ReadonlySet<string>>(new Set())
    const queryClient = useQueryClient()
    const { data: savedStructures = [], isLoading: savedStructuresLoading } = useEvaluationTemplates()
    const { saveAsTemplate } = useEvaluationTemplateMutations()
    const router = useRouter()
    const workspaceId = useWorkspaceStore((s) => s.active?.nanoId || s.active?.publicId)

    const handleGoToStudents = () => {
        if (workspaceId) router.push(`/w/${workspaceId}/classes/${classId}/students`)
    }




    // Inicializar por defecto el periodo correspondiente a la fecha actual según los datos
    useEffect(() => {
        const availablePeriods = gridData?.academicPeriods || gradingSetup?.academicPeriods || (clase as any)?.academicPeriods || []
        if (availablePeriods.length > 0) {
            const isValidCurrent = selectedPeriodId === "all" || availablePeriods.some((p: any) => p.id === selectedPeriodId)
            if (!isValidCurrent) {
                const currentPeriod = findCurrentAcademicPeriod(availablePeriods)
                if (currentPeriod?.id) {
                    setSelectedPeriodId(currentPeriod.id)
                }
            }
        }
    }, [gridData?.academicPeriods, gradingSetup?.academicPeriods, clase, selectedPeriodId])

    // Reiniciar modo edición al cambiar de periodo
    useEffect(() => {
        setIsEditMode(false)
        setPendingGrades(new Map())
    }, [selectedPeriodId])

    const periods: AcademicPeriodDto[] = gridData?.academicPeriods || gradingSetup?.academicPeriods || (clase as any)?.academicPeriods || []
    const currentPeriod = periods.find((p) => p.id === selectedPeriodId) || periods[0] || null

    const activePeriod = periods.find((p) => p.id === selectedPeriodId)
    const activePeriodName = selectedPeriodId === "all"
        ? "Todos los periodos (Anual)"
        : (activePeriod?.name || "")
    const isCurrentDateActive = activePeriod ? isPeriodActiveDate(activePeriod) : false

    const defaultStructureName = `Estructura de evaluación - ${currentPeriod?.name || "Periodo"}`

    const handleUseStructure = async ({ templateId, name }: { templateId: string; name: string }): Promise<string | void> => {
        if (!selectedPeriodId || selectedPeriodId === "all") return
        try {
            await cloneScheme.mutateAsync({ schemeId: templateId, newName: name, targetClassId: classId, targetPeriodId: selectedPeriodId })
            void queryClient.invalidateQueries({ queryKey: ["evaluation-templates"] })
            notify.success("Usamos la estructura guardada", `Copiamos ${name} a ${currentPeriod?.name || "este periodo"}.`, { icon: <Copy className="size-5 text-primary" /> })
            setIsUseStructureOpen(false)
        } catch (err) {
            if (err instanceof ApiError && err.code === "EvaluationScheme.DuplicateName") return getApiErrorMessage(err)
            notify.error("No pudimos usar la estructura", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    const handleSaveStructure = async (name: string): Promise<string | void> => {
        if (!gridData?.schemeId) return
        try {
            await saveAsTemplate.mutateAsync({ schemeId: gridData.schemeId, newName: name })
            notify.success("Guardamos la plantilla de estructura", `Ya puedes usar ${name} en tus otras clases.`, { icon: <BookTemplate className="size-5 text-primary" /> })
            setSavedAsTemplateIds((prev) => new Set(prev).add(gridData.schemeId as string))
            setIsSaveStructureOpen(false)
        } catch (err) {
            if (err instanceof ApiError && err.code === "EvaluationScheme.DuplicateName") return getApiErrorMessage(err)
            notify.error("No pudimos guardar la plantilla", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    // Registrar cambios en memoria durante el modo edición
    const handleRecordGrade = useCallback(
        async (nodeId: string, studentId: string, score: number | null, isExcused = false, feedback: string | null = null) => {
            setPendingGrades((prev) => {
                const next = new Map(prev)
                const key = `${nodeId}_${studentId}`
                next.set(key, {
                    nodeId,
                    studentId,
                    score: score ?? null,
                    isExcused: Boolean(isExcused),
                    feedback: feedback || null,
                })
                return next
            })
        },
        []
    )

    // Iniciar modo edición
    const handleStartEditMode = () => {
        setIsEditMode(true)
    }

    // Cancelar modo edición y descartar cambios no guardados
    const handleCancelEditMode = () => {
        setPendingGrades(new Map())
        setIsEditMode(false)
        notify.info("Descartamos los cambios", "Se descartaron los cambios no guardados.", { icon: <Undo2 className="size-5 text-muted-foreground" /> })
    }

    // Enviar todas las calificaciones pendientes a la base de datos
    const handleSaveGrades = async (reason?: string) => {
        if (!gridData?.schemeId) {
            notify.error("Algo salió mal", "No se encontró la estructura de evaluación activa.")
            return
        }

        if (pendingGrades.size === 0) {
            setIsEditMode(false)
            return
        }

        const gradesArray = Array.from(pendingGrades.values())

        try {
            await bulkRecordGrades.mutateAsync({
                schemeId: gridData.schemeId,
                grades: gradesArray,
                reason,
            })

            notify.success("Guardamos las calificaciones", `${gradesArray.length} ${gradesArray.length === 1 ? "calificación" : "calificaciones"}.`, { icon: <PencilLine className="size-5 text-primary" /> })

            setPendingGrades(new Map())
            setIsEditMode(false)
        } catch (err: any) {
            notify.error("No pudimos guardar las calificaciones", getApiErrorMessage(err, "Lo que escribiste sigue en la planilla. Revisa tu conexión y guarda de nuevo."))
        }
        setIsAskingReason(false)
    }

    // Inicializar estructura estándar rápida si el calificador está vacío
    const handleInitializeDefaultStructure = async () => {
        if (!gridData?.schemeId) return

        try {
            const categories = gradingSetup?.evaluationCategories?.length
                ? gradingSetup.evaluationCategories
                : [
                    { name: "Evaluaciones Parciales", weightPercentage: 40 },
                    { name: "Talleres y Tareas", weightPercentage: 40 },
                    { name: "Autoevaluación", weightPercentage: 20 },
                ]

            const createdNodes: Array<{ id: string; name: string; weightBps: number }> = []

            for (let i = 0; i < categories.length; i++) {
                const cat = categories[i]!

                if (i === 0) {
                    // El primer nodo nace con 10,000 bps (100%)
                    const res = await createNode.mutateAsync({
                        schemeId: gridData.schemeId,
                        parentId: null,
                        name: cat.name,
                        type: "Group",
                        weightBps: 10000,
                        localWeightPercentage: 100,
                        orderIndex: 1,
                    })
                    const newNodeId = (res as any)?.id || (res as any)?.publicId
                    createdNodes.push({ id: newNodeId, name: cat.name, weightBps: 10000 })
                } else {
                    // Nodos subsecuentes: ajustan proporcionalmente a los existentes para sumar 10,000 bps
                    const targetWeightBps = Math.max(100, Math.round((cat.weightPercentage || 20) * 100))
                    const remainingBps = Math.max(100, 10000 - targetWeightBps)
                    const prevSumBps = createdNodes.reduce((sum, n) => sum + n.weightBps, 0) || 10000

                    let allocated = 0
                    const siblingAdjustments: SiblingWeightAdjustmentDto[] = []

                    createdNodes.forEach((prevNode, idx) => {
                        const isLastPrev = idx === createdNodes.length - 1
                        const adjustedBps = isLastPrev
                            ? Math.max(1, remainingBps - allocated)
                            : Math.max(1, Math.round((prevNode.weightBps / prevSumBps) * remainingBps))
                        allocated += adjustedBps

                        prevNode.weightBps = adjustedBps
                        siblingAdjustments.push({
                            nodeId: prevNode.id,
                            weightBps: adjustedBps,
                            newWeightBps: adjustedBps,
                        })
                    })

                    const res = await createNode.mutateAsync({
                        schemeId: gridData.schemeId,
                        parentId: null,
                        name: cat.name,
                        type: "Group",
                        weightBps: targetWeightBps,
                        localWeightPercentage: Number((targetWeightBps / 100).toFixed(1)),
                        orderIndex: i + 1,
                        siblingWeightAdjustments: siblingAdjustments,
                    })
                    const newNodeId = (res as any)?.id || (res as any)?.publicId
                    createdNodes.push({ id: newNodeId, name: cat.name, weightBps: targetWeightBps })
                }
            }

            notify.success("Creamos los ejes iniciales", "Se crearon los ejes de evaluación iniciales.", { icon: <EjeIcon className="size-5 text-primary" /> })
        } catch (err: any) {
            notify.error("Algo salió mal", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    const handleOpenAddActivity = (parentId?: string | null, parentColor?: string | null) => {
        const firstGroup = gridData?.columns?.find((c) => c.type === "Group")
        const effectiveId = parentId || firstGroup?.id || null
        setAddActivityParentId(effectiveId)

        const col = gridData?.columns?.find((c) => c.id === effectiveId)
        const effectiveColor = parentColor || (col as any)?.color || col?.colorHex || null
        setAddActivityParentColor(effectiveColor)

        setIsAddActivityOpen(true)
    }

    const handleOpenAddComponent = (parentId?: string | null) => {
        setAddGroupParentId(parentId || null)
        setIsAddGroupOpen(true)
    }

    // Exportar a CSV
    const { data: annualData } = useAnnualGradebook(classId)

    const handleExportCsv = () => {
        const isAnnual = selectedPeriodId === "all"
        if (isAnnual ? !annualData?.students.length : !gridData?.students?.length) return

        // Escapa comas, comillas y saltos de línea según RFC 4180
        const csvCell = (value: string | number | null | undefined) => {
            const text = value === null || value === undefined ? "" : String(value)
            return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
        }
        const pct = (n: number | undefined) => (typeof n === "number" ? ` (${Number(n.toFixed(1))}%)` : "")

        let headers: string[]
        let rows: (string | number)[][]

        if (isAnnual && annualData) {
            // Sábana anual: una columna por periodo, la definitiva anual y el nivel de desempeño
            const decimals = annualData.decimalPlaces
            headers = [
                "Estudiante",
                "Código",
                ...periods.map((p) => p.name),
                "Definitiva anual",
                "Desempeño",
                "Estado",
            ]
            rows = annualData.students.map((student) => [
                student.fullName,
                student.studentCode || "",
                ...periods.map((p) => {
                    const score = p.id ? student.periodGrades[p.id]?.score : null
                    return score !== null && score !== undefined ? score.toFixed(decimals) : ""
                }),
                student.annualScore !== null ? student.annualScore.toFixed(decimals) : "",
                student.performanceLevel?.name ?? "",
                student.annualScore === null ? "" : student.isPassing ? "Aprueba" : "En riesgo",
            ])
        } else {
            const grid = gridData!
            const leafCols = (grid.columns || []).filter((c) => c.type === "Leaf")
            headers = ["Estudiante", "Código", ...leafCols.map((c) => `${c.name}${pct(c.localWeightPercentage)}`)]
            const gradesByKey = new Map((grid.grades || []).map((g) => [`${g.nodeId}_${g.studentId}`, g]))
            rows = grid.students.map((student) => [
                student.fullName,
                student.studentCode || "",
                ...leafCols.map((col) => {
                    const entry = gradesByKey.get(`${col.id}_${student.id}`)
                    if (entry?.isExcused) return "EX"
                    return entry?.score !== undefined && entry?.score !== null ? entry.score : ""
                }),
            ])
        }

        const csvContent = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")
        // BOM para que Excel respete las tildes; Blob para no depender del largo de una URL de datos
        const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" })
        const url = URL.createObjectURL(blob)
        const link = document.createElement("a")
        link.href = url
        link.download = `Calificaciones_${clase.nombre || clase.name || "Clase"}_${isAnnual ? "Sabana anual" : currentPeriod?.name || "Periodo"}.csv`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
    }

    // Notas que se perderían al eliminar la estructura del periodo
    const recordedGrades = (gridData?.grades || []).filter((g) => (g.score !== null && g.score !== undefined) || g.isExcused || g.feedback).length

    const handleDeleteStructure = async () => {
        if (!gridData?.schemeId) return
        // Primero la copia de las notas: después ya no hay de dónde sacarlas
        if (recordedGrades > 0) handleExportCsv()
        try {
            await deleteScheme.mutateAsync(gridData.schemeId)
            notify.success("Eliminamos la estructura", `${currentPeriod?.name || "El periodo"} quedó sin ejes, instrumentos ni actividades.`, { icon: <Trash2 className="size-5 text-muted-foreground" /> })
            setIsDeleteStructureOpen(false)
        } catch (err) {
            notify.error("No pudimos eliminar la estructura", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    if (isLoading) {
        return <LenioLoader area="evaluations" />
    }

    if (isError) {
        return (
            <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-lg border border-red-200 dark:border-red-900/50 space-y-3">
                <p className="text-sm font-bold text-red-600 dark:text-red-400">
                    No se pudo cargar el calificador de la clase
                </p>
                <p className="text-xs text-slate-500">
                    {getApiErrorMessage(error, "Intenta recargar la página.")}
                </p>
            </div>
        )
    }

    const lastPeriodEvent = lastEventOf(periodHistory, currentPeriod?.id)
    // Con una solicitud pendiente, el docente espera la respuesta.
    const canReopen = reopeningWay !== null && !(reopeningWay === "request" && lastPeriodEvent?.action === "Submitted")
    const hasScheme = Boolean(gridData?.hasScheme && gridData?.schemeId)
    const hasColumns = (gridData?.columns || []).length > 0
    const currentScheme = allSchemes.find((s) => s.id === gridData?.schemeId)
    // La cuadrícula trae el origen de la estructura que se ve; la lista de estructuras puede llegar atrasada
    const sourceTemplate = gridData?.sourceTemplate ?? currentScheme?.sourceTemplate
    const isDecidedByArea = Boolean(gridData?.columns?.some((c) => c.isLockedByArea))
    const originLine = isDecidedByArea ? "Los ejes y porcentajes los decidió el área" : hasScheme ? structureOrigin(sourceTemplate) : null
    // Ya hay una plantilla igual (se guardó antes o en esta sesión) o la estructura viene de una: no se ofrece guardarla otra vez.
    const savedAsTemplate =
        (gridData?.schemeId ? savedAsTemplateIds.has(gridData.schemeId) : false) ||
        (currentScheme ? matchesSavedStructure(currentScheme as Parameters<typeof matchesSavedStructure>[0], savedStructures) : false)
    const alreadySavedAsTemplate = savedAsTemplate || Boolean(sourceTemplate)

    return (
        <div className="w-full space-y-3">
            {/* Barra de herramientas superior */}
            <div className="px-3">
                <GradebookToolbar
                    periods={periods}
                    selectedPeriodId={selectedPeriodId}
                    onSelectPeriod={(id) => unsaved.guard(() => setSelectedPeriodId(id))}
                    currentPeriodId={activePeriod?.id}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    onAddActivity={() => handleOpenAddActivity()}
                    onAddComponent={() => handleOpenAddComponent()}
                    onOpenConsolidatedDialog={() => setIsConsolidatedOpen(true)}
                    onClosePeriod={() => setIsClosePeriodOpen(true)}
                    onReopenPeriod={canReopen ? () => setIsReopenOpen(true) : undefined}
                    reopenLabel={reopeningWay === "request" ? "Pedir que lo reabran" : "Reabrir periodo"}
                    closedNote={reopeningNote(lastPeriodEvent)}
                    isReadOnly={isReadOnly}
                    isCorrecting={needsReason}
                    onOpenHistory={isInstitutional ? () => setIsHistoryOpen(true) : undefined}
                    onOpenDescriptorsDialog={() => setIsDescriptorsOpen(true)}
                    onExportCsv={handleExportCsv}
                    isEditMode={isEditMode}
                    onStartEditMode={handleStartEditMode}
                    onCancelEditMode={handleCancelEditMode}
                    onSaveGrades={() => (needsReason ? setIsAskingReason(true) : handleSaveGrades())}
                    isSavingGrades={bulkRecordGrades.isPending}
                    pendingChangesCount={pendingGrades.size}
                    hasScheme={hasScheme}
                    hasColumns={hasColumns}
                    editBlockedReason={
                        !gridData?.columns?.some((c) => c.type === "Leaf")
                            ? "Agrega una actividad para calificar"
                            : !gridData.students?.length
                              ? "Agrega estudiantes para calificar"
                              : undefined
                    }
                    originLine={hasColumns ? originLine : null}
                    onDeleteStructure={isDecidedByArea ? undefined : () => setIsDeleteStructureOpen(true)}
                    onSaveAsTemplate={alreadySavedAsTemplate ? undefined : () => setIsSaveStructureOpen(true)}
                />
            </div>

            {/* Vista Sábana Anual (Todos los periodos) o Vista de Periodo Individual */}
            {selectedPeriodId !== "all" && !hasColumns ? (
                <GradebookEmptyState
                    isReadOnly={isReadOnly}
                    onStartWizard={() => setIsWizardOpen(true)}
                    onUseSavedStructure={savedStructures.length > 0 ? () => setIsUseStructureOpen(true) : undefined}
                />
            ) : selectedPeriodId !== "all" && !gridData?.students?.length ? (
                <GradebookNoStudentsState
                    axes={(gridData?.columns ?? [])
                        .filter((c) => c.type === "Group" && !(c.parentId || c.parentNodeId))
                        .sort((a, b) => a.orderIndex - b.orderIndex)
                        .map((c) => c.name)}
                    onAddStudents={isReadOnly ? undefined : handleGoToStudents}
                />
            ) : selectedPeriodId === "all" ? (
                <AnnualGradebookSpreadsheet
                    classId={classId}
                    periods={periods}
                    searchTerm={searchTerm}
                    isReadOnly={isReadOnly}
                />
            ) : (
                <GradebookSpreadsheet
                    gridData={gridData!}
                    selectedPeriodId={selectedPeriodId}
                    searchTerm={searchTerm}
                    isEditMode={isEditMode}
                    onRecordGrade={handleRecordGrade}
                    onAddActivityInGroup={(groupId, colorHex) => handleOpenAddActivity(groupId, colorHex)}
                    onAddSubcomponent={(groupId) => handleOpenAddComponent(groupId)}
                    onAddRootGroup={isDecidedByArea ? undefined : () => {
                        if (!hasScheme) {
                            setIsCreateSchemeOpen(true)
                        } else {
                            handleOpenAddComponent(null)
                        }
                    }}
                />
            )}

            <GradeHistorySheet
                open={isHistoryOpen}
                onOpenChange={setIsHistoryOpen}
                classId={classId}
                students={gridData?.students ?? []}
                decimalPlaces={gradingSetup?.decimalPlaces ?? gridData?.decimalPlaces ?? 1}
            />

            <UseStructureDialog
                open={isUseStructureOpen}
                onOpenChange={setIsUseStructureOpen}
                templates={savedStructures}
                isLoading={savedStructuresLoading}
                defaultName={defaultStructureName}
                periodName={currentPeriod?.name}
                pending={cloneScheme.isPending}
                onConfirm={handleUseStructure}
            />
            <SaveStructureDialog open={isSaveStructureOpen} onOpenChange={setIsSaveStructureOpen} defaultName={`${currentScheme?.name ?? defaultStructureName} (plantilla)`} pending={saveAsTemplate.isPending} onSubmit={handleSaveStructure} />

            <GradingStructureWizard
                open={isWizardOpen}
                onOpenChange={setIsWizardOpen}
                classId={classId}
                className={clase.nombre || clase.name}
                schemeId={hasScheme ? gridData?.schemeId : null}
                periodId={selectedPeriodId !== "all" ? selectedPeriodId : null}
                periodName={activePeriodName}
                setup={gradingSetup}
            />

            {/* Diálogo para crear la estructura de evaluación */}
            <CreateEvaluationSchemeDialog
                open={isCreateSchemeOpen}
                onOpenChange={setIsCreateSchemeOpen}
                classId={classId}
                className={clase.nombre || clase.name}
                defaultScaleMin={gradingSetup?.minGrade ?? gridData?.scaleMin ?? 1.0}
                defaultScaleMax={gradingSetup?.maxGrade ?? gridData?.scaleMax ?? 5.0}
                defaultPassingScore={gradingSetup?.passingGrade ?? gridData?.passingScore ?? 3.0}
                defaultDecimalPlaces={gradingSetup?.decimalPlaces ?? gridData?.decimalPlaces ?? 1}
                evaluationCategories={gradingSetup?.evaluationCategories || []}
                academicPeriods={periods}
                selectedPeriodId={selectedPeriodId}
                existingSchemes={allSchemes}
            />

            {/* Diálogo especializado para crear Componentes / Categorías */}
            {gridData?.schemeId && (
                <CreateEvaluationGroupDialog
                    open={isAddGroupOpen}
                    onOpenChange={setIsAddGroupOpen}
                    classId={classId}
                    schemeId={gridData.schemeId}
                    columns={gridData.columns || []}
                    defaultParentId={addGroupParentId}
                />
            )}

            {/* Diálogo especializado para añadir Actividades Calificables */}
            {gridData?.schemeId && (
                <AddEvaluationActivityDialog
                    open={isAddActivityOpen}
                    onOpenChange={setIsAddActivityOpen}
                    classId={classId}
                    schemeId={gridData.schemeId}
                    columns={gridData.columns || []}
                    defaultParentId={addActivityParentId}
                    defaultParentColor={addActivityParentColor}
                    onCreateComponentRequest={() => {
                        setIsAddActivityOpen(false)
                        setIsAddGroupOpen(true)
                    }}
                />
            )}

            <ConfirmDialog
                open={isDeleteStructureOpen}
                onOpenChange={setIsDeleteStructureOpen}
                variant="destructive"
                tag="Estructura de evaluación"
                title={`¿Eliminar la estructura de ${currentPeriod?.name ?? "este periodo"}?`}
                description={
                    recordedGrades > 0
                        ? `Se eliminan los ejes, instrumentos, actividades y ${recordedGrades === 1 ? "la nota registrada" : `las ${recordedGrades} notas registradas`}. Antes descargamos las notas en un archivo para consultarlas: no sirve para recuperarlas aquí. Esto no se puede deshacer.`
                        : "Se eliminan los ejes, instrumentos y actividades de este periodo. Esto no se puede deshacer."
                }
                confirmText={recordedGrades > 0 ? currentPeriod?.name : undefined}
                confirmLabel={recordedGrades > 0 ? "Descargar notas y eliminar" : "Eliminar estructura"}
                isPending={deleteScheme.isPending}
                onConfirm={handleDeleteStructure}
            />

            {isReopenOpen && reopeningWay && currentPeriod?.id && (
                <ReopenPeriodDialog
                    classId={classId}
                    periodId={currentPeriod.id}
                    periodName={currentPeriod.name}
                    way={reopeningWay}
                    onClose={() => setIsReopenOpen(false)}
                />
            )}
            {isAskingReason && (
                <ReasonDialog
                    onClose={() => setIsAskingReason(false)}
                    tag="Corrección"
                    title={pendingGrades.size === 1 ? "¿Corregir 1 nota?" : `¿Corregir ${pendingGrades.size} notas?`}
                    description="Esta clase es de otro docente. Tu nombre y el motivo quedan en el historial de notas."
                    confirmLabel="Guardar corrección"
                    isPending={bulkRecordGrades.isPending}
                    onConfirm={handleSaveGrades}
                />
            )}
            <UnsavedChangesDialog
                open={unsaved.isAsking}
                onOpenChange={(open) => !open && unsaved.stay()}
                onDiscard={unsaved.discard}
                description="Escribiste notas que todavía no están guardadas. Si sales ahora, se perderán."
            />
            <ClosePeriodDialog
                open={isClosePeriodOpen}
                onOpenChange={setIsClosePeriodOpen}
                classId={classId}
                period={currentPeriod}
                onPeriodClosed={() => setIsConsolidatedOpen(true)}
            />

            <ConsolidatedPeriodDialog
                open={isConsolidatedOpen}
                onOpenChange={setIsConsolidatedOpen}
                classId={classId}
                periodId={currentPeriod?.id}
                periodName={currentPeriod?.name}
                decimalPlaces={gridData?.decimalPlaces ?? 1}
                reopenLabel={reopeningWay === "request" ? "Pedir que lo reabran" : "Reabrir periodo"}
                onRequestReopen={canReopen ? () => {
                    setIsConsolidatedOpen(false)
                    setIsReopenOpen(true)
                } : undefined}
                onRequestClose={isReadOnly ? undefined : () => {
                    setIsConsolidatedOpen(false)
                    setIsClosePeriodOpen(true)
                }}
            />

            <PeriodDescriptorsDialog
                open={isDescriptorsOpen}
                onOpenChange={setIsDescriptorsOpen}
                classId={classId}
                periodId={selectedPeriodId !== "all" ? selectedPeriodId : null}
                periodName={currentPeriod?.name || "Periodo Actual"}
                performanceLevels={gridData?.performanceLevels || gradingSetup?.performanceLevels || []}
                decimalPlaces={gradingSetup?.decimalPlaces ?? gridData?.decimalPlaces ?? 1}
            />
        </div>
    )
}
