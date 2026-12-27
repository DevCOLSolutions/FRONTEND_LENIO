"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useRemoveQualityDocument } from "@/hooks/quality/use-quality-documents"
import { getApiErrorMessage } from "@/lib/api/translator"

interface RemoveProps {
    nodeId: string
    name: string
    onCancel: () => void
    onRemoved: () => void
}

/** Saca un documento de sus procesos, con el motivo para el historial. El archivo sigue en el repositorio. */
export function QualityDocumentRemove({ nodeId, name, onCancel, onRemoved }: RemoveProps) {
    const [reason, setReason] = useState("")
    const remove = useRemoveQualityDocument()

    const handleConfirm = async () => {
        if (!reason.trim()) {
            sileo.error({ title: "Escribe por qué lo quitas" })
            return
        }
        try {
            await remove.mutateAsync({ nodeId, reason: reason.trim() })
            sileo.success({ title: `Quitamos «${name}» de Quality`, description: "El archivo sigue en el repositorio." })
            onRemoved()
        } catch (err) {
            sileo.error({ title: "No pudimos quitarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ConfirmDialog
            open
            onOpenChange={(open) => !open && onCancel()}
            tag="Quitar"
            title={`¿Quitamos «${name}» de Quality?`}
            description="Deja de aparecer en sus procesos. El archivo sigue en el repositorio y guardamos el cambio en el historial."
            confirmLabel="Quitar"
            isPending={remove.isPending}
            onConfirm={handleConfirm}
        >
            <Field>
                <FieldLabel htmlFor="quality-document-reason">Motivo</FieldLabel>
                <Textarea id="quality-document-reason" value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
            </Field>
        </ConfirmDialog>
    )
}
