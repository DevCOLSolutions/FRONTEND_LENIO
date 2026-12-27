"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useRemoveQualityDocument } from "@/hooks/quality/use-quality-documents"
import { getApiErrorMessage } from "@/lib/api/translator"
import { removalOptions, type RemovalWay } from "@/lib/quality-documents"
import type { QualityDocumentVersions } from "@/types/quality"
import { QualityChoice } from "./quality-choice"

interface RemoveProps {
    data: QualityDocumentVersions
    onClose: () => void
    /** Salió de Quality: su página ya no existe. */
    onRemoved: () => void
}

/** Retira un documento que ya no se usa o quita de Quality uno que no debía estar. Siempre con el motivo. */
export function QualityDocumentRemove({ data, onClose, onRemoved }: RemoveProps) {
    const { nodeId, name } = data.document
    const options = removalOptions(data)
    const [way, setWay] = useState<RemovalWay | undefined>(options.length === 1 ? options[0]!.value : undefined)
    const [reason, setReason] = useState("")
    const remove = useRemoveQualityDocument()

    const handleConfirm = async () => {
        if (!way || !reason.trim()) {
            sileo.error({ title: way ? "Escribe el motivo" : "Elige qué pasó con el documento" })
            return
        }
        try {
            await remove.mutateAsync({ nodeId, retire: way === "retire", reason: reason.trim() })
            if (way === "retire") {
                sileo.success({ title: `Retiramos «${name}»`, description: "Conservamos todas sus versiones." })
                onClose()
            } else {
                sileo.success({ title: `Quitamos «${name}» de Quality`, description: "El archivo sigue en el repositorio." })
                onRemoved()
            }
        } catch (err) {
            sileo.error({ title: "No pudimos hacer el cambio", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ConfirmDialog
            open
            onOpenChange={(open) => !open && onClose()}
            tag="Retirar"
            title={`¿Qué hacemos con «${name}»?`}
            description="Guardamos el motivo en el historial."
            confirmLabel={way === "remove" ? "Quitar de Quality" : "Retirar"}
            isPending={remove.isPending}
            onConfirm={handleConfirm}
        >
            <div className="space-y-4">
                <QualityChoice label="¿Qué pasó con el documento?" value={way} options={options} onChange={setWay} />
                <Field>
                    <FieldLabel htmlFor="quality-document-reason">Motivo</FieldLabel>
                    <Textarea id="quality-document-reason" value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
                </Field>
            </div>
        </ConfirmDialog>
    )
}
