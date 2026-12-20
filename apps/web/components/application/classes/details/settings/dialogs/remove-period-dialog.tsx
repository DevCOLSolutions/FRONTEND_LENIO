"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useClassPeriodUsage } from "@/hooks/evaluations/use-class-period-usage"
import { periodLossSummary } from "@/lib/class-periods"

export interface RemovePeriodDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    /** Periodo que se quiere quitar (el que ya existe en la clase). */
    period: { id: string; name: string } | null
    /** `confirmDataLoss` es true si la persona aceptó perder lo que el periodo tiene registrado. */
    onConfirm: (confirmDataLoss: boolean) => void
}

/** Quitar un periodo: dice qué tiene registrado y, si hay datos, pide escribir su nombre antes de aceptar perderlos. */
export function RemovePeriodDialog({ open, onOpenChange, classId, period, onConfirm }: RemovePeriodDialogProps) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && period && <RemovePeriodBody classId={classId} period={period} onConfirm={onConfirm} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function RemovePeriodBody({ classId, period, onConfirm, onCancel }: { classId: string; period: { id: string; name: string }; onConfirm: RemovePeriodDialogProps["onConfirm"]; onCancel: () => void }) {
    const usage = useClassPeriodUsage(classId, period.id, true)
    const [typed, setTyped] = useState("")

    const data = usage.data
    const hasData = Boolean(data?.hasData)
    const summary = data ? periodLossSummary(data) : { lost: [], kept: [] }
    const nameMatches = typed.trim().toLowerCase() === period.name.trim().toLowerCase()
    const canConfirm = Boolean(data) && (!hasData || nameMatches)

    return (
        <DialogContent className="gap-0 p-0 sm:max-w-md" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">Quitar «{period.name}»</DialogTitle>
                <DialogDescription>El periodo se quita cuando guardes los cambios. Hasta entonces puedes deshacerlo.</DialogDescription>
            </DialogHeader>

            <div className="min-h-56 space-y-4 px-6 py-5 text-sm">
                {usage.isLoading && (
                    <div className="space-y-2">
                        <Skeleton className="h-4 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                )}

                {usage.isError && !data && <p className="text-destructive">No pudimos revisar qué tiene registrado este periodo. Cierra e inténtalo de nuevo.</p>}

                {data && !hasData && <p className="text-muted-foreground">Este periodo no tiene calificaciones, actividades ni asistencia registradas. Se puede quitar sin perder nada.</p>}

                {data && hasData && (
                    <>
                        <div className="space-y-2">
                            <p className="font-medium text-foreground">Se eliminará de forma permanente:</p>
                            <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                                {summary.lost.map((item) => (
                                    <li key={item}>{item}</li>
                                ))}
                            </ul>
                        </div>
                        {summary.kept.length > 0 && (
                            <p className="text-xs text-muted-foreground">Se conservan, sin periodo asignado: {summary.kept.join(" y ")}.</p>
                        )}
                        <div className="space-y-2">
                            <Label htmlFor="remove-period-name">Para confirmar, escribe «{period.name}»</Label>
                            <Input id="remove-period-name" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" />
                        </div>
                    </>
                )}
            </div>

            <DialogFooter className="mx-0 mb-0 border-t border-border px-6 py-4">
                <Button variant="outline" onClick={onCancel}>
                    Cancelar
                </Button>
                <Button variant={hasData ? "destructive" : "default"} disabled={!canConfirm} onClick={() => onConfirm(hasData)}>
                    Quitar periodo
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}
