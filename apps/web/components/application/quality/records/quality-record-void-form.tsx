"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { DialogFooter } from "@workspace/ui/components/dialog"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useVoidQualityRecord } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityRecord } from "@/types/quality-records"

/** Anula un registro con error. No se borra. */
export function QualityRecordVoidForm({ record, onCancel, onVoided }: { record: QualityRecord; onCancel: () => void; onVoided: () => void }) {
    const [reason, setReason] = useState("")
    const annul = useVoidQualityRecord()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await annul.mutateAsync({ recordId: record.publicId, reason: reason.trim() })
            sileo.success({ title: `Anulamos «${record.name}»`, description: "Lo conservamos con el motivo. Ya puedes subir el correcto." })
            onVoided()
        } catch (err) {
            sileo.error({ title: "No pudimos anularlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <Field>
                <FieldLabel htmlFor="quality-record-void">Por qué lo anulas</FieldLabel>
                <Textarea id="quality-record-void" value={reason} required maxLength={500} placeholder="Faltaba una firma" onChange={(e) => setReason(e.target.value)} />
                <FieldDescription className="text-xs">No se puede deshacer. Lo conservamos con este motivo, y solo lo verán los responsables.</FieldDescription>
            </Field>
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel} disabled={annul.isPending}>
                    Cancelar
                </Button>
                <Button type="submit" variant="destructive" disabled={annul.isPending || !reason.trim()}>
                    {annul.isPending && <Loader2 className="size-4 animate-spin" />}
                    Anular
                </Button>
            </DialogFooter>
        </form>
    )
}
