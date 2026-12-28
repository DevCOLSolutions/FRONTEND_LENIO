"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useFinishQualityForm } from "@/hooks/quality/use-quality-forms"
import { getApiErrorMessage } from "@/lib/api/translator"
import { detailsToSend, newRecordDetails, recordYear } from "@/lib/quality-records"
import type { QualityRecordDetails, QualityRecordSummary } from "@/types/quality-records"
import { QualityRecordDetailFields } from "../records/quality-record-detail-fields"

interface FinishDialogProps {
    formId: string
    name: string
    summary: QualityRecordSummary
    /** Guarda lo último que se escribió, antes de cerrar la hoja. */
    onBeforeFinish: () => Promise<unknown>
    onClose: () => void
    onFinished: () => void
}

/** Lo que falta para que la hoja llena sea un registro: cuándo ocurrió y quién lo ve. */
export function QualityFormFinishDialog({ formId, name, summary, onBeforeFinish, onClose, onFinished }: FinishDialogProps) {
    const [details, setDetails] = useState<QualityRecordDetails>({ ...newRecordDetails(summary), name })
    const [isSaving, setIsSaving] = useState(false)
    const finish = useFinishQualityForm()
    const year = recordYear(summary, details.occurredOn, details.academicYearId)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSaving(true)
        try {
            await onBeforeFinish()
            await finish.mutateAsync({ formId, details: detailsToSend(details, year) })
            sileo.success({ title: `Guardamos «${details.name.trim()}»`, description: "Ya es un registro del proceso." })
            onFinished()
        } catch (err) {
            sileo.error({ title: "No pudimos terminarlo", description: getApiErrorMessage(err) })
            setIsSaving(false)
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !isSaving && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Terminar</DialogTitle>
                        <DialogDescription>Lo guardamos como registro y ya no se cambia. Si después encuentras un error, lo anulas y llenas otro.</DialogDescription>
                    </DialogHeader>
                    <QualityRecordDetailFields details={details} summary={summary} year={year} onChange={(part) => setDetails((current) => ({ ...current, ...part }))} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                            Seguir llenando
                        </Button>
                        <Button type="submit" disabled={isSaving || year.isBlocked}>
                            {isSaving && <Loader2 className="size-4 animate-spin" />}
                            Terminar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
