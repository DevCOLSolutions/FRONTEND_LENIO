"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { useRemovePeriodRecovery, useSavePeriodRecovery } from "@/hooks/evaluations/use-period-recovery"
import { getApiErrorMessage } from "@/lib/api/translator"
import { todayLocal } from "@/lib/current-period"
import { parseScore, resolveRecovery } from "@/lib/period-recovery"
import type { ClassGradebookGridResponse, GradebookStudent } from "@/types/gradebook"
import type { RecoveryRule } from "@/types/period-recovery"

interface PeriodRecoveryDialogProps {
    grid: ClassGradebookGridResponse
    rule: RecoveryRule
    periodId: string
    periodName: string
    /** A quién se le registra. Vacío si está cerrado. */
    student: GradebookStudent | null
    onClose: () => void
}

/** La recuperación de todo un periodo: la nota que sacó y la fecha. Las notas de las actividades no se tocan. */
export function PeriodRecoveryDialog({ student, onClose, ...form }: PeriodRecoveryDialogProps) {
    return (
        <Dialog open={student !== null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="sm:max-w-md">{student && <RecoveryForm key={student.id} student={student} onClose={onClose} {...form} />}</DialogContent>
        </Dialog>
    )
}

function RecoveryForm({ grid, rule, periodId, periodName, student, onClose }: PeriodRecoveryDialogProps & { student: GradebookStudent }) {
    const { scaleMin, scaleMax, passingScore, decimalPlaces: decimals } = grid
    const saved = student.recovery
    const original = saved?.originalGrade ?? student.finalGrade ?? scaleMin
    const [text, setText] = useState(saved ? saved.score.toFixed(decimals) : "")
    const [date, setDate] = useState(saved?.date ?? todayLocal())
    const save = useSavePeriodRecovery(grid.classId, periodId)
    const remove = useRemovePeriodRecovery(grid.classId, periodId)
    const isBusy = save.isPending || remove.isPending

    const parsed = parseScore(text, scaleMin, scaleMax)
    const score = parsed === null ? null : Number(parsed.toFixed(decimals))
    const final = score === null ? null : resolveRecovery(original, score, passingScore, rule)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (score === null || !date) return
        try {
            const result = await save.mutateAsync({ studentId: student.id, score, date })
            sileo.success({ title: "Guardamos la recuperación", description: `${student.fullName} quedó en ${result.finalGrade.toFixed(decimals)}.` })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar la recuperación", description: getApiErrorMessage(err) })
        }
    }

    const handleRemove = async () => {
        try {
            await remove.mutateAsync(student.id)
            sileo.success({ title: "Quitamos la recuperación", description: `La definitiva volvió a ser ${original.toFixed(decimals)}.` })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos quitar la recuperación", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <DialogHeader>
                <DialogTitle>Recuperación de {periodName}</DialogTitle>
                <DialogDescription>
                    {student.fullName} perdió el periodo con {original.toFixed(decimals)}. Esa nota queda guardada.
                </DialogDescription>
            </DialogHeader>

            <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                    <Label htmlFor="recovery-score">Nota que sacó</Label>
                    <Input
                        id="recovery-score"
                        inputMode="decimal"
                        autoComplete="off"
                        autoFocus
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder={`De ${scaleMin.toFixed(decimals)} a ${scaleMax.toFixed(decimals)}`}
                        aria-invalid={text.trim() !== "" && score === null}
                    />
                </div>
                <div className="space-y-1.5">
                    <Label htmlFor="recovery-date">Fecha</Label>
                    <Input id="recovery-date" type="date" required max={todayLocal()} value={date} onChange={(e) => setDate(e.target.value)} />
                </div>
            </div>

            <p className="text-sm text-muted-foreground" aria-live="polite">
                {text.trim() !== "" && score === null ? (
                    <span className="text-destructive">
                        Escribe una nota entre {scaleMin.toFixed(decimals)} y {scaleMax.toFixed(decimals)}.
                    </span>
                ) : final === null ? (
                    rule === "UpToPassing" ? (
                        `En tu colegio, quien recupera queda máximo en ${passingScore.toFixed(decimals)}.`
                    ) : (
                        "En tu colegio, quien recupera queda con la nota que sacó."
                    )
                ) : (
                    <>
                        Quedará en <span className="font-semibold text-foreground">{final.toFixed(decimals)}</span>
                        {final === original && ": la recuperación nunca baja la nota"}.
                    </>
                )}
            </p>

            <DialogFooter className={saved ? "sm:justify-between" : undefined}>
                {saved && (
                    <Button type="button" variant="ghost" className="text-destructive" onClick={handleRemove} disabled={isBusy}>
                        {remove.isPending && <Loader2 className="size-4 animate-spin" />}
                        Quitar recuperación
                    </Button>
                )}
                <Button type="submit" disabled={score === null || !date || isBusy}>
                    {save.isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar
                </Button>
            </DialogFooter>
        </form>
    )
}
