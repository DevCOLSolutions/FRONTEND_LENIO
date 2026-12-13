"use client"

import React, { useState } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { GradebookColumn } from "@/types/gradebook"
import { useDeleteEvaluationNode } from "@/hooks/evaluations/use-evaluation-nodes"
import { sileo } from "sileo"
import {
    Trash2,
    AlertTriangle,
    Loader2,
    FolderTree,
    Layers,
    FileText,
} from "lucide-react"

interface DeleteEvaluationNodeDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    schemeId: string
    nodeToDelete: GradebookColumn | null
    allColumns?: GradebookColumn[]
    onDeleteSuccess?: (deletedNode: GradebookColumn, remainingSiblings: GradebookColumn[]) => void
}

export function DeleteEvaluationNodeDialog({
    open,
    onOpenChange,
    classId,
    schemeId,
    nodeToDelete,
    allColumns = [],
    onDeleteSuccess,
}: DeleteEvaluationNodeDialogProps) {
    const deleteNode = useDeleteEvaluationNode(classId)
    const [serverError, setServerError] = useState<string | null>(null)

    if (!nodeToDelete) return null

    const isGroup = nodeToDelete.type === "Group"
    const nodeTypeName = isGroup
        ? nodeToDelete.parentId
            ? "Instrumento de evaluación"
            : "Eje de evaluación"
        : "Actividad"

    const remainingSiblings = allColumns.filter(
        (c) => (c.parentId || null) === (nodeToDelete.parentId || null) && c.id !== nodeToDelete.id
    )

    const handleDeleteConfirm = async () => {
        if (!schemeId || !nodeToDelete) return

        setServerError(null)

        try {
            await deleteNode.mutateAsync({
                schemeId,
                nodeId: nodeToDelete.id,
            })

            sileo.success({
                title: `${nodeTypeName} eliminado`,
                description: `"${nodeToDelete.name}" fue removido exitosamente.`,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
            onOpenChange(false)

            // El rebalanceo posterior sólo debe ejecutarse si se elimina un nodo no-leaf (Eje o Instrumento)
            const isNonLeaf = isGroup || nodeToDelete.type !== "Leaf"
            if (onDeleteSuccess && isNonLeaf && remainingSiblings.length > 1) {
                onDeleteSuccess(nodeToDelete, remainingSiblings)
            }
        } catch (err: any) {
            console.error("[DeleteEvaluationNode Error]", err)
            const exactMsg = err?.detail || err?.data?.detail || err?.message || "No se pudo eliminar el elemento."
            setServerError(exactMsg)
            sileo.error({
                title: "Error al eliminar",
                description: exactMsg,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md   shadow-2xl">
                <DialogHeader className="">

                    <DialogTitle className="">
                        Eliminar {nodeTypeName}
                    </DialogTitle>
                    <DialogDescription className="">
                        ¿Estás seguro de que deseas eliminar <b>"{nodeToDelete.name}"</b>?
                        {isGroup
                            ? " Esta acción borrará en cascada todas las actividades y calificaciones guardadas dentro de este grupo. Este cambio será irreversible."
                            : " Se eliminarán todas las calificaciones registradas en esta actividad. Este cambio será irreversible."}
                    </DialogDescription>

                </DialogHeader>

                <div className="space-y-3 pt-1">
                    {/* Alerta de Error del Servidor */}
                    {serverError && (
                        <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-2 text-xs text-red-700 dark:text-red-300">
                            <AlertTriangle className="size-4 text-red-500 shrink-0 mt-0.5" />
                            <div className="flex-1 whitespace-pre-wrap">{serverError}</div>
                        </div>
                    )}

                    {/* Resumen del Elemento */}
                    <div className="p-3.5 bg-muted rounded-lg border border-muted flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                            {isGroup ? (
                                <FolderTree className="size-4 text-amber-500 shrink-0" />
                            ) : (
                                <FileText className="size-4 text-[#19303E] dark:text-emerald-400 shrink-0" />
                            )}
                            <div className="flex flex-col min-w-0">
                                <span className="text-sm  truncate">
                                    {nodeToDelete.name}
                                </span>

                            </div>
                        </div>
                    </div>


                </div>

                <DialogFooter className="pt-2 gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                        disabled={deleteNode.isPending}
                        className=""
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={handleDeleteConfirm}
                        disabled={deleteNode.isPending}
                        className=""
                    >
                        {deleteNode.isPending ? (
                            <>
                                <Loader2 className="size-3.5 animate-spin" />
                                <span>Eliminando...</span>
                            </>
                        ) : (
                            <>
                                <Trash2 className="size-3.5" />
                                <span>Eliminar {nodeTypeName}</span>
                            </>
                        )}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
