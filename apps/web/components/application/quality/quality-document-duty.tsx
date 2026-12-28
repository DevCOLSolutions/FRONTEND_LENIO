"use client"

import { useState } from "react"
import { Loader2, UserRound } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { DatePicker } from "@/components/ui/date-picker"
import { useAssignQualityDocument } from "@/hooks/quality/use-quality-documents"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import type { QualityDocument, QualityDocumentVersions } from "@/types/quality"
import { QualityPersonSelect } from "./quality-person-select"
import { Datum } from "./quality-process-summary"

/** Quién mantiene al día el documento, quién lo aprueba y cuándo toca volver a revisarlo. */
export function QualityDocumentDuty({ data: { document, approver }, canEdit }: { data: QualityDocumentVersions; canEdit: boolean }) {
    const [editing, setEditing] = useState(false)
    return (
        <section className="space-y-4 rounded-lg border border-border bg-card p-4">
            <dl className="grid gap-4 sm:grid-cols-3">
                <Datum label="Responsable">
                    {document.responsible ? `${document.responsible.name}${document.responsibleIsFromProcess ? " (el del proceso)" : ""}` : "Sin asignar"}
                </Datum>
                <Datum label="Quién aprueba">{approver?.name ?? "Quien administra la calidad"}</Datum>
                <Datum label="Próxima revisión">{document.nextReviewOn ? formatDate(document.nextReviewOn) : "Sin fecha"}</Datum>
            </dl>
            {canEdit && (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                    <UserRound className="size-4" />
                    Cambiar responsable o fecha
                </Button>
            )}
            {editing && <DutyDialog document={document} onClose={() => setEditing(false)} />}
        </section>
    )
}

function DutyDialog({ document, onClose }: { document: QualityDocument; onClose: () => void }) {
    const own = document.responsibleIsFromProcess ? null : document.responsible
    const [responsible, setResponsible] = useState(own?.userId ?? null)
    const [nextReviewOn, setNextReviewOn] = useState(document.nextReviewOn ?? "")
    const assign = useAssignQualityDocument()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await assign.mutateAsync({ nodeId: document.nodeId, responsibleUserId: responsible, nextReviewOn: nextReviewOn || null })
            sileo.success({ title: "Guardamos los cambios" })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !assign.isPending && onClose()}>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <DialogHeader>
                        <DialogTitle>Responsable y revisión</DialogTitle>
                        <DialogDescription className="break-words">{document.name}</DialogDescription>
                    </DialogHeader>
                    <QualityPersonSelect
                        id="quality-document-responsible"
                        label="Responsable"
                        emptyLabel="El del proceso"
                        description="Puede enviar versiones nuevas. No las aprueba."
                        value={responsible}
                        saved={own}
                        onChange={setResponsible}
                    />
                    <Field>
                        <FieldLabel htmlFor="quality-next-review">Próxima revisión</FieldLabel>
                        <DatePicker id="quality-next-review" value={nextReviewOn} onChange={setNextReviewOn} placeholder="Sin fecha" clearable />
                        <FieldDescription className="text-xs">Avisamos al responsable 30 días antes y ese día. El documento sigue vigente.</FieldDescription>
                    </Field>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={assign.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={assign.isPending}>
                            {assign.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
