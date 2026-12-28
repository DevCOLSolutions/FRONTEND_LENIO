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
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { UserMinus, AlertTriangle, Loader2 } from "lucide-react"
import { StudentDirectoryItem } from "@/types/academic-hierarchy"
import { useWithdrawStudentFromAcademicYear } from "@/hooks/academic/use-academic-hierarchy"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { sileo } from "sileo"
import { useSchoolYear } from "@/hooks/academic/use-school-year"

interface StudentWithdrawDialogProps {
    student: StudentDirectoryItem | null
    academicYear?: number
    open: boolean
    onOpenChange: (open: boolean) => void
    onSuccess?: () => void
}

export function StudentWithdrawDialog({
    student,
    academicYear: propYear,
    open,
    onOpenChange,
    onSuccess,
}: StudentWithdrawDialogProps) {
    const { selectedYearNumber } = useActiveAcademicYear()
    const academicYear = propYear ?? selectedYearNumber ?? new Date().getFullYear()
    const { id: academicYearId, label: yearLabel } = useSchoolYear()

    const [withdrawalDate, setWithdrawalDate] = useState(() => new Date().toISOString().split("T")[0])
    const [withdrawalReason, setWithdrawalReason] = useState("")

    const withdrawMutation = useWithdrawStudentFromAcademicYear()

    if (!student) return null

    const studentName = student.fullName || `${student.firstName} ${student.lastName}`

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!withdrawalReason.trim()) {
            sileo.error({
                title: "Motivo obligatorio",
                description: "Por favor indica el motivo o causal del retiro institucional.",
            })
            return
        }

        try {
            await withdrawMutation.mutateAsync({
                studentId: student.id,
                year: academicYear,
                payload: {
                    withdrawalReason: withdrawalReason.trim(),
                    withdrawalDate: withdrawalDate || undefined,
                    academicYearPublicId: academicYearId,
                },
            })

            sileo.success({
                title: "Retiro registrado",
                description: `${studentName} ha sido formalmente retirado del año lectivo ${yearLabel}.`,
            })

            setWithdrawalReason("")
            onOpenChange(false)
            onSuccess?.()
        } catch (err: unknown) {
            sileo.error({
                title: "Error al registrar retiro",
                description: err instanceof Error ? err.message : "No fue posible registrar el retiro del estudiante.",
            })
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md rounded-lg border border-border bg-card p-6 shadow-sm">
                <DialogHeader className="space-y-1 text-left">
                    <div className="flex items-center gap-2">
                        <div className="size-8 rounded-lg bg-muted flex items-center justify-center text-foreground border border-border">
                            <UserMinus className="size-4 text-muted-foreground" />
                        </div>
                        <div>
                            <DialogTitle className="text-base font-semibold text-foreground">
                                Retiro Formal de Año Lectivo
                            </DialogTitle>
                            <DialogDescription className="text-xs text-muted-foreground">
                                Período escolar {yearLabel} • Expediente de {studentName}
                            </DialogDescription>
                        </div>
                    </div>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4 py-2 text-xs">
                    <div className="p-3 rounded-lg border border-border bg-muted/40 flex items-start gap-2.5">
                        <AlertTriangle className="size-4 text-muted-foreground shrink-0 mt-0.5" />
                        <div className="space-y-0.5 leading-relaxed">
                            <p className="font-medium text-foreground">Preservación de Trayectoria</p>
                            <p className="text-muted-foreground">
                                El estudiante quedará en estado <strong>Retirado</strong> para el ciclo {yearLabel}. Todas sus calificaciones previas, asistencias y notas históricas se conservarán intactas.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Fecha de Retiro *</Label>
                        <Input
                            type="date"
                            value={withdrawalDate}
                            onChange={(e) => setWithdrawalDate(e.target.value)}
                            className="font-mono"
                            required
                        />
                    </div>

                    <div className="space-y-1.5">
                        <Label className="text-xs font-medium">Motivo o Justificación de Retiro *</Label>
                        <Textarea
                            value={withdrawalReason}
                            onChange={(e) => setWithdrawalReason(e.target.value)}
                            placeholder="Ej: Traslado a otra institución por cambio de residencia familiar..."
                            className="min-h-[80px] text-xs resize-none"
                            required
                        />
                    </div>

                    <DialogFooter className="flex items-center justify-end gap-2 pt-2 border-t border-border">
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => onOpenChange(false)}
                            disabled={withdrawMutation.isPending}
                        >
                            Cancelar
                        </Button>
                        <Button
                            type="submit"
                            size="sm"
                            variant="destructive"
                            disabled={withdrawMutation.isPending || !withdrawalReason.trim()}
                            className="gap-1.5"
                        >
                            {withdrawMutation.isPending && (
                                <Loader2 className="size-3.5 animate-spin" />
                            )}
                            <span>Confirmar Retiro</span>
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
