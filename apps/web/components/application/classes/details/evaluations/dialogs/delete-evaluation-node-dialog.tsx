"use client"

import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { GradebookCellEntry, GradebookColumn } from "@/types/gradebook"
import { useDeleteEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { getApiErrorMessage } from "@/lib/api/translator"
import { notify } from "@/store/alert-store"
import { Trash2 } from "lucide-react"
import { countNodeGrades } from "./count-node-grades"

interface DeleteEvaluationNodeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    nodeToDelete: GradebookColumn | null
    allColumns?: GradebookColumn[]
    grades?: GradebookCellEntry[]
    onDeleteSuccess?: (deletedNode: GradebookColumn, remainingSiblings: GradebookColumn[]) => void
}

export function DeleteEvaluationNodeDialog({
    open,
    onOpenChange,
    classId,
    schemeId,
    nodeToDelete,
    allColumns = [],
    grades = [],
    onDeleteSuccess,
}: DeleteEvaluationNodeDialogProps) {
    const deleteNode = useDeleteEvaluationNode(classId)

    if (!nodeToDelete) return null

    const isGroup = nodeToDelete.type === "Group"
    const noun = !isGroup ? "actividad" : nodeToDelete.parentId ? "instrumento" : "eje"
    const gradeCount = countNodeGrades(nodeToDelete, allColumns, grades)
    const gradesText = gradeCount === 1 ? "la nota que ya pusiste" : `las ${gradeCount} notas que ya pusiste`
    const contents = noun === "eje" ? "sus instrumentos y actividades" : noun === "instrumento" ? "sus actividades" : null
    const lost = [contents, gradeCount > 0 ? gradesText : null].filter(Boolean).join(", además de ")

    const handleDeleteConfirm = async () => {
        if (!schemeId) return
        const remainingSiblings = allColumns.filter((c) => (c.parentId || null) === (nodeToDelete.parentId || null) && c.id !== nodeToDelete.id)

        try {
            await deleteNode.mutateAsync({ schemeId, nodeId: nodeToDelete.id })
            notify.success(`Eliminamos ${noun === "actividad" ? "la actividad" : `el ${noun}`}`, `${nodeToDelete.name} ya no está en la planilla.`, { icon: <Trash2 className="size-5 text-muted-foreground" /> })
            onOpenChange(false)
            // Solo al quitar un eje o un instrumento hay porcentajes que volver a repartir
            if (isGroup && remainingSiblings.length > 1) onDeleteSuccess?.(nodeToDelete, remainingSiblings)
        } catch (err) {
            notify.error("No pudimos eliminar", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    return (
        <ConfirmDialog
            open={open}
            onOpenChange={onOpenChange}
            variant="destructive"
            tag="Estructura de evaluación"
            title={`¿Eliminar ${nodeToDelete.name}?`}
            description={lost ? `También se borran ${lost}. No se puede deshacer.` : "No se puede deshacer."}
            confirmText={gradeCount > 0 ? nodeToDelete.name : undefined}
            confirmLabel="Eliminar"
            isPending={deleteNode.isPending}
            onConfirm={handleDeleteConfirm}
        />
    )
}
