"use client"

import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { DatePicker, parseLocalDate } from "@/components/ui/date-picker"
import type { RecordYearChoice } from "@/lib/quality-records"
import type { QualityRecordDetails, QualityRecordSummary } from "@/types/quality-records"
import { QualityRecordAccessFields } from "./quality-record-access-fields"

interface DetailFieldsProps {
    details: QualityRecordDetails
    summary: QualityRecordSummary
    year: RecordYearChoice
    onChange: (part: Partial<QualityRecordDetails>) => void
}

/** Los datos de un registro y quién lo ve. Son los mismos si se sube un archivo o si se llenó un formato. */
export function QualityRecordDetailFields({ details, summary, year: { academicYear, isClosed, isBlocked }, onChange }: DetailFieldsProps) {
    return (
        <>
            <Field>
                <FieldLabel htmlFor="quality-record-name">Nombre</FieldLabel>
                <Input id="quality-record-name" value={details.name} required maxLength={200} placeholder="Acta del consejo académico" onChange={(e) => onChange({ name: e.target.value })} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                    <FieldLabel htmlFor="quality-record-type">Tipo</FieldLabel>
                    <Input id="quality-record-type" list="quality-record-types" value={details.type} required maxLength={60} placeholder="Acta" onChange={(e) => onChange({ type: e.target.value })} />
                    <datalist id="quality-record-types">
                        {summary.types.map((type) => (
                            <option key={type} value={type} />
                        ))}
                    </datalist>
                </Field>
                <Field>
                    <FieldLabel htmlFor="quality-record-date">Cuándo ocurrió</FieldLabel>
                    <DatePicker id="quality-record-date" value={details.occurredOn} maxDate={parseLocalDate(summary.today)} onChange={(occurredOn) => onChange({ occurredOn, academicYearId: null })} />
                </Field>
                {summary.yearGrouping === "AcademicYear" && (
                    <Field>
                        <FieldLabel htmlFor="quality-record-year">Año escolar</FieldLabel>
                        <Select value={academicYear?.key ?? ""} onValueChange={(academicYearId) => onChange({ academicYearId })}>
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
                    <Input id="quality-record-period" value={details.period} maxLength={60} placeholder="Opcional" onChange={(e) => onChange({ period: e.target.value })} />
                </Field>
            </div>
            {isClosed && (
                <Field>
                    <FieldLabel htmlFor="quality-record-reason">Por qué lo agregas ahora</FieldLabel>
                    <Textarea id="quality-record-reason" value={details.reason} required maxLength={500} disabled={isBlocked} onChange={(e) => onChange({ reason: e.target.value })} />
                    <FieldDescription className="text-xs">
                        {isBlocked ? "Ese año ya cerró. Pide a administración de calidad que lo agregue." : "Ese año ya cerró. El motivo queda en el historial."}
                    </FieldDescription>
                </Field>
            )}
            <QualityRecordAccessFields sharing={details.sharing} canOpenToAll={summary.canLead} onChange={(sharing) => onChange({ sharing })} />
        </>
    )
}
