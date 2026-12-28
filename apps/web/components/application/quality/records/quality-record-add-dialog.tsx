"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useQualityDocuments } from "@/hooks/quality/use-quality-documents"
import { useAddQualityRecord } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import { detailsToSend, newRecordDetails, recordYear, recordYearKey, sourceDocuments } from "@/lib/quality-records"
import type { QualityRecordInput, QualityRecordSummary } from "@/types/quality-records"
import { QualityFileField } from "../quality-file-field"
import { QualityRecordDetailFields } from "./quality-record-detail-fields"

const NO_DOCUMENT = "none"

interface AddDialogProps {
    processId: string
    summary: QualityRecordSummary
    onClose: () => void
    /** El año donde quedó, para mostrarlo. */
    onAdded: (yearKey: string) => void
}

/** Sube la prueba de algo que ya ocurrió. */
export function QualityRecordAddDialog({ processId, summary, onClose, onAdded }: AddDialogProps) {
    const [record, setRecord] = useState<QualityRecordInput>({ ...newRecordDetails(summary), documentId: null })
    const change = (part: Partial<QualityRecordInput>) => setRecord((current) => ({ ...current, ...part }))
    const add = useAddQualityRecord()
    const documents = sourceDocuments(useQualityDocuments(processId).data ?? [], processId)
    const year = recordYear(summary, record.occurredOn, record.academicYearId)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!record.file) {
            sileo.error({ title: "Elige el archivo del registro" })
            return
        }
        try {
            await add.mutateAsync({ processId, record: { ...record, ...detailsToSend(record, year) } })
            sileo.success({ title: `Guardamos «${record.name.trim()}»` })
            onAdded(recordYearKey(record, year))
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar el registro", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !add.isPending && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Agregar registro</DialogTitle>
                        <DialogDescription>La prueba de algo que ya se hizo. Después no se cambia: si tiene un error, se anula y subes el correcto.</DialogDescription>
                    </DialogHeader>
                    <QualityFileField label="Archivo del registro" file={record.file} emptyText="PDF, Word, Excel o una foto." onChange={(file) => change({ file })} />
                    {documents.length > 0 && (
                        <Field>
                            <FieldLabel htmlFor="quality-record-document">Con qué documento se hizo</FieldLabel>
                            <Select value={record.documentId ?? NO_DOCUMENT} onValueChange={(id) => change({ documentId: id === NO_DOCUMENT ? null : id })}>
                                <SelectTrigger id="quality-record-document">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value={NO_DOCUMENT}>Ninguno</SelectItem>
                                    {documents.map((d) => (
                                        <SelectItem key={d.nodeId} value={d.nodeId}>
                                            {[d.code, d.name].filter(Boolean).join(" · ")}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    )}
                    <QualityRecordDetailFields details={record} summary={summary} year={year} onChange={change} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={add.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={add.isPending || year.isBlocked}>
                            {add.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
