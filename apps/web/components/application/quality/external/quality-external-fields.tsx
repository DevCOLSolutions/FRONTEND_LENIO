"use client"

import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Switch } from "@workspace/ui/components/switch"
import { DatePicker } from "@/components/ui/date-picker"
import type { QualityEditionInput, QualityExternalSheet } from "@/types/quality-external"
import { QualityFileField } from "../quality-file-field"

interface SheetProps {
    sheet: QualityExternalSheet
    onChange: (change: Partial<QualityExternalSheet>) => void
}

export function QualityExternalNameFields({ sheet, onChange }: SheetProps) {
    return (
        <>
            <Field>
                <FieldLabel htmlFor="quality-external-name">Nombre</FieldLabel>
                <Input id="quality-external-name" value={sheet.name} required maxLength={200} placeholder="Decreto de evaluación de estudiantes" onChange={(e) => onChange({ name: e.target.value })} />
            </Field>
            <Field>
                <FieldLabel htmlFor="quality-external-issuer">Quién lo publica</FieldLabel>
                <Input id="quality-external-issuer" value={sheet.issuer} required maxLength={150} placeholder="Ministerio de Educación Nacional" onChange={(e) => onChange({ issuer: e.target.value })} />
            </Field>
        </>
    )
}

/** Si tiene derechos de autor no se sube: se anota dónde está la copia. */
export function QualityExternalCopyFields({ sheet, warning, onChange }: SheetProps & { warning?: string }) {
    return (
        <>
            <Field orientation="horizontal">
                <div className="space-y-1">
                    <FieldLabel htmlFor="quality-external-copyright">Tiene derechos de autor</FieldLabel>
                    <FieldDescription className="text-xs">{warning ?? "Como una norma ISO. No guardamos el archivo, solo dónde está la copia."}</FieldDescription>
                </div>
                <Switch id="quality-external-copyright" checked={sheet.isCopyrighted} onCheckedChange={(isCopyrighted) => onChange({ isCopyrighted })} />
            </Field>
            {sheet.isCopyrighted && (
                <Field>
                    <FieldLabel htmlFor="quality-external-copy">Dónde está la copia</FieldLabel>
                    <Input id="quality-external-copy" value={sheet.copyLocation ?? ""} maxLength={200} placeholder="Oficina de calidad" onChange={(e) => onChange({ copyLocation: e.target.value })} />
                </Field>
            )}
        </>
    )
}

interface EditionProps {
    edition: QualityEditionInput
    /** Con derechos de autor no se ofrece subir el archivo. */
    canUpload: boolean
    /** Ya tiene un archivo guardado. */
    keepsFile?: boolean
    onChange: (change: Partial<QualityEditionInput>) => void
}

export function QualityEditionFields({ edition, canUpload, keepsFile, onChange }: EditionProps) {
    return (
        <>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field>
                    <FieldLabel htmlFor="quality-edition-reference">Número o edición</FieldLabel>
                    <Input id="quality-edition-reference" value={edition.reference} required maxLength={80} placeholder="1290 de 2009" onChange={(e) => onChange({ reference: e.target.value })} />
                </Field>
                <Field>
                    <FieldLabel htmlFor="quality-edition-date">Fecha de publicación</FieldLabel>
                    <DatePicker id="quality-edition-date" value={edition.issuedOn} onChange={(issuedOn) => onChange({ issuedOn })} placeholder="Opcional" clearable />
                </Field>
            </div>
            <Field>
                <FieldLabel htmlFor="quality-edition-url">Enlace oficial</FieldLabel>
                <Input id="quality-edition-url" inputMode="url" value={edition.officialUrl} maxLength={1000} placeholder="https://" onChange={(e) => onChange({ officialUrl: e.target.value })} />
            </Field>
            {canUpload && (
                <QualityFileField
                    label="Archivo de la edición"
                    file={edition.file}
                    emptyText={keepsFile ? "Si no subes otro, usamos el que ya está." : "Opcional, si no basta el enlace."}
                    onChange={(file) => onChange({ file })}
                />
            )}
        </>
    )
}

export function QualityNextReviewField({ value, required, onChange }: { value: string; required?: boolean; onChange: (value: string) => void }) {
    return (
        <Field>
            <FieldLabel htmlFor="quality-external-review">Próxima revisión</FieldLabel>
            <DatePicker id="quality-external-review" value={value} onChange={onChange} placeholder="Sin fecha" clearable={!required} />
            <FieldDescription className="text-xs">Avisamos al responsable 30 días antes y ese día, para que compruebe si sigue vigente.</FieldDescription>
        </Field>
    )
}
