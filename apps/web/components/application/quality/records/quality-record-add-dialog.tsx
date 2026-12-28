"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import { useAddQualityRecord } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PRIVATE_SHARING, recordYear } from "@/lib/quality-records"
import type { QualityRecordInput, QualityRecordSummary } from "@/types/quality-records"
import { QualityFileField } from "../quality-file-field"
import { QualityRecordAccessFields } from "./quality-record-access-fields"

interface AddDialogProps {
    processId: string
    summary: QualityRecordSummary
    onClose: () => void
    /** El año donde quedó, para mostrarlo. */
    onAdded: (yearKey: string) => void
}

/** Sube la prueba de algo que ya ocurrió. */
export function QualityRecordAddDialog({ processId, summary, onClose, onAdded }: AddDialogProps) {
    const [record, setRecord] = useState<QualityRecordInput>({
        name: "", type: "", occurredOn: summary.today, period: "", academicYearId: null, reason: "", sharing: PRIVATE_SHARING,
    })
    const change = (part: Partial<QualityRecordInput>) => setRecord((current) => ({ ...current, ...part }))
    const add = useAddQualityRecord()
    const { academicYear, isClosed } = recordYear(summary, record.occurredOn, record.academicYearId)
    const blocked = isClosed && !summary.canAddToClosedYears

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!record.file) {
            sileo.error({ title: "Elige el archivo del registro" })
            return
        }
        try {
            await add.mutateAsync({ processId, record: { ...record, academicYearId: academicYear?.key ?? null, reason: isClosed ? record.reason : "" } })
            sileo.success({ title: `Guardamos «${record.name.trim()}»` })
            onAdded(academicYear?.key ?? record.occurredOn.slice(0, 4))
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
                    <Field>
                        <FieldLabel htmlFor="quality-record-name">Nombre</FieldLabel>
                        <Input id="quality-record-name" value={record.name} required maxLength={200} placeholder="Acta del consejo académico" onChange={(e) => change({ name: e.target.value })} />
                    </Field>
                    <div className="grid gap-4 sm:grid-cols-2">
                        <Field>
                            <FieldLabel htmlFor="quality-record-type">Tipo</FieldLabel>
                            <Input id="quality-record-type" list="quality-record-types" value={record.type} required maxLength={60} placeholder="Acta" onChange={(e) => change({ type: e.target.value })} />
                            <datalist id="quality-record-types">
                                {summary.types.map((type) => (
                                    <option key={type} value={type} />
                                ))}
                            </datalist>
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="quality-record-date">Cuándo ocurrió</FieldLabel>
                            <DatePicker id="quality-record-date" value={record.occurredOn} maxDate={parseLocalDate(summary.today)} onChange={(occurredOn) => change({ occurredOn, academicYearId: null })} />
                        </Field>
                        {summary.yearGrouping === "AcademicYear" && (
                            <Field>
                                <FieldLabel htmlFor="quality-record-year">Año escolar</FieldLabel>
                                <Select value={academicYear?.key ?? ""} onValueChange={(academicYearId) => change({ academicYearId })}>
                                    <SelectTrigger id="quality-record-year">
                                        <SelectValue placeholder="Elige uno" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {summary.years.filter((y) => y.startsOn).map((y) => (
                                            <SelectItem key={y.key} value={y.key}>
                                                {y.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </Field>
                        )}
                        <Field>
                            <FieldLabel htmlFor="quality-record-period">Periodo</FieldLabel>
                            <Input id="quality-record-period" value={record.period} maxLength={60} placeholder="Opcional" onChange={(e) => change({ period: e.target.value })} />
                        </Field>
                    </div>
                    {isClosed && (
                        <Field>
                            <FieldLabel htmlFor="quality-record-reason">Por qué lo agregas ahora</FieldLabel>
                            <Textarea id="quality-record-reason" value={record.reason} required maxLength={500} disabled={blocked} onChange={(e) => change({ reason: e.target.value })} />
                            <FieldDescription className="text-xs">
                                {blocked ? "Ese año ya cerró. Pide a administración de calidad que lo agregue." : "Ese año ya cerró. El motivo queda en el historial."}
                            </FieldDescription>
                        </Field>
                    )}
                    <QualityRecordAccessFields sharing={record.sharing} canOpenToAll={summary.canLead} onChange={(sharing) => change({ sharing })} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={add.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={add.isPending || blocked}>
                            {add.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
