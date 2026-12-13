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
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { UserMinus, Trash2, CheckCircle2, ShieldAlert, Loader2 } from "lucide-react"
import { ApiError } from "@/lib/api"
import { StudentDirectoryItem } from "@/types/academic-hierarchy"
import { useUpdateStudent } from "@/hooks/students/use-update-student"
import { useDeleteStudent } from "@/hooks/students/use-delete-student"
import { sileo } from "sileo"

interface StudentDeleteDialogProps {
    student: StudentDirectoryItem | null
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function StudentDeleteDialog({
    student,
    open,
    onOpenChange,
    onSuccess,
}: StudentDeleteDialogProps) {
    const [actionType, setActionType] = useState<"soft" | "hard">("soft")
    const [confirmInput, setConfirmInput] = useState("")
    const [isProcessing, setIsProcessing] = useState(false)

    const updateStudentMutation = useUpdateStudent()
    const deleteStudentMutation = useDeleteStudent()

    if (!student) return null

    const studentName = student.fullName || `${student.firstName} ${student.lastName}`
    const isCurrentlyActive = student.isActive !== false
    const expectedConfirmation = student.studentCode || student.lastName.toUpperCase()

    const handleToggleActiveState = async () => {
        setIsProcessing(true)
        try {
            const nextActiveState = !isCurrentlyActive
            // El endpoint PUT /students/{id} requiere los datos base y el campo isActive
            await updateStudentMutation.mutateAsync({
                studentId: student.id,
                payload: {
                    firstName: student.firstName,
                    lastName: student.lastName,
                    studentCode: student.studentCode || null,
                    documentType: typeof student.documentType === "number" ? student.documentType : 0,
                    documentNumber: student.documentNumber || null,
                    isActive: nextActiveState,
                },
            })

            sileo.success({
                title: nextActiveState ? "Estudiante reactivado" : "Estudiante retirado / inactivado",
                description: nextActiveState
                    ? `${studentName} ahora figura como estudiante ACTIVO en la institución.`
                    : `${studentName} ha sido marcado como INACTIVO / RETIRADO. Su historial se preserva intacto.`,
            })

            onOpenChange(false)
            onSuccess?.()
        } catch (err: unknown) {
            sileo.error({
                title: "Error al actualizar estado",
                description: err instanceof Error ? err.message : "No fue posible cambiar el estado del estudiante.",
            })
        } finally {
            setIsProcessing(false)
        }
    }

    const handlePermanentDelete = async () => {
        if (confirmInput.trim().toUpperCase() !== expectedConfirmation.toUpperCase()) {
            sileo.error({
                title: "Confirmación requerida",
                description: `Escribe exactamente "${expectedConfirmation}" para confirmar la eliminación definitiva.`,
            })
            return
        }

        setIsProcessing(true)
        try {
            // Intentar eliminación institucional si existe
            // Si el backend falla por trayectoria o no implementado, informar con claridad
            await deleteStudentMutation.mutateAsync({
                studentId: student.id,
            })

            sileo.success({
                title: "Estudiante eliminado",
                description: `El expediente de ${studentName} ha sido eliminado permanentemente del sistema.`,
            })

            onOpenChange(false)
            setConfirmInput("")
            onSuccess?.()
        } catch (err: unknown) {
            sileo.error({
                title: "No se puede eliminar definitivamente",
                description:
                    err instanceof ApiError
                        ? err.detail || err.message
                        : err instanceof Error
                            ? err.message
                            : "El estudiante cuenta con trayectoria académica activa o el sistema requiere inactivación previa.",
            })
        } finally {
            setIsProcessing(false)
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
                <DialogHeader className="space-y-1.5 text-left">
                    <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-foreground border border-border">
                            <UserMinus className="size-4" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold text-foreground">
                                Gestión de Estado del Estudiante
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Control de retiro o eliminación del expediente institucional
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                {/* Resumen del estudiante */}
                <div className="rounded-lg border border-border bg-muted/40 p-3 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                        <span className="font-medium text-foreground">{studentName}</span>
                        <Badge variant="outline" className="text-xs font-mono">
                            {student.studentCode || "Sin código"}
                        </Badge>
                    </div>
                    <div className="flex items-center justify-between text-muted-foreground">
                        <span>Curso asignado: {student.currentCourseName || "Sin curso"}</span>
                        <span>Estado actual: {isCurrentlyActive ? "Activo" : "Inactivo / Retirado"}</span>
                    </div>
                </div>

                {/* Selector de modo: Retiro (Soft) vs Eliminación Permanente (Hard) */}
                <div className="flex rounded-lg border border-border p-1 bg-muted/30 gap-1">
                    <button
                        type="button"
                        onClick={() => setActionType("soft")}
                        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors ${
                            actionType === "soft"
                                ? "bg-background text-foreground shadow-sm"
                                : "text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {isCurrentlyActive ? "Retirar / Inactivar" : "Reactivar Estudiante"}
                    </button>
                    <button
                        type="button"
                        onClick={() => setActionType("hard")}
                        className={`flex-1 py-1.5 px-3 rounded-md text-xs font-medium transition-colors ${
                            actionType === "hard"
                                ? "bg-destructive/10 text-destructive shadow-sm"
                                : "text-muted-foreground hover:text-destructive"
                        }`}
                    >
                        Eliminación definitiva
                    </button>
                </div>

                {actionType === "soft" ? (
                    <div className="space-y-3 py-1 text-xs">
                        <div className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/20 p-3 text-muted-foreground">
                            <CheckCircle2 className="size-4 text-foreground shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="font-medium text-foreground">
                                    {isCurrentlyActive ? "Recomendado: Retiro suave (Soft Delete)" : "Reactivación de matrícula"}
                                </p>
                                <p className="leading-relaxed">
                                    {isCurrentlyActive
                                        ? "El estudiante dejará de aparecer en listas activas y reportes ordinarios, pero su historial de calificaciones, asistencias y matrícula se mantendrán intactos para fines de auditoría."
                                        : "El estudiante volverá a figurar en el directorio activo y podrá ser asignado a grupos escolares para el año lectivo en curso."}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="space-y-3 py-1 text-xs">
                        <div className="flex items-start gap-2.5 rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-destructive">
                            <ShieldAlert className="size-4 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                                <p className="font-medium">Acción irreversible (Hard Delete)</p>
                                <p className="text-muted-foreground leading-relaxed">
                                    Esta acción destruirá completamente el registro del estudiante. Si el estudiante ya tiene notas, asistencias o evaluaciones registradas en algún periodo, el sistema impedirá su borrado para proteger la consistencia académica.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <Label className="text-xs text-foreground font-medium">
                                Para confirmar, escribe <span className="font-mono font-semibold select-all text-foreground">{expectedConfirmation}</span>:
                            </Label>
                            <Input
                                value={confirmInput}
                                onChange={(e) => setConfirmInput(e.target.value)}
                                placeholder={`Escribe ${expectedConfirmation}`}
                                className="font-mono"
                            />
                        </div>
                    </div>
                )}

                <DialogFooter className="flex items-center justify-end gap-2 pt-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onOpenChange(false)}
                        disabled={isProcessing}
                    >
                        Cancelar
                    </Button>

                    {actionType === "soft" ? (
                        <Button
                            type="button"
                            size="sm"
                            onClick={handleToggleActiveState}
                            disabled={isProcessing}
                            className="gap-1.5"
                        >
                            {isProcessing && <Loader2 className="size-3.5 animate-spin" />}
                            <span>{isCurrentlyActive ? "Confirmar Retiro" : "Reactivar Estudiante"}</span>
                        </Button>
                    ) : (
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={handlePermanentDelete}
                            disabled={
                                isProcessing ||
                                confirmInput.trim().toUpperCase() !== expectedConfirmation.toUpperCase()
                            }
                            className="gap-1.5"
                        >
                            {isProcessing ? (
                                <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                                <Trash2 className="size-3.5" />
                            )}
                            <span>Eliminar Definitivamente</span>
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
