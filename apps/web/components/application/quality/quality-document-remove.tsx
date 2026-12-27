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
    /** Uno aprobado se retira y conserva sus versiones; uno que nunca se aprobó sale de Quality. */
    retire?: boolean
    onCancel: () => void
    onRemoved: () => void
}

/** Quita un documento de Quality o lo retira, con el motivo para el historial. El archivo sigue en el repositorio. */
export function QualityDocumentRemove({ nodeId, name, retire = false, onCancel, onRemoved }: RemoveProps) {
    const [reason, setReason] = useState("")
    const remove = useRemoveQualityDocument()

    const handleConfirm = async () => {
        if (!reason.trim()) {
            sileo.error({ title: retire ? "Escribe por qué lo retiras" : "Escribe por qué lo quitas" })
            return
        }
        try {
            await remove.mutateAsync({ nodeId, retire, reason: reason.trim() })
            sileo.success(
                retire
                    ? { title: `Retiramos «${name}»`, description: "Conservamos todas sus versiones." }
                    : { title: `Quitamos «${name}» de Quality`, description: "El archivo sigue en el repositorio." }
            )
            onRemoved()
        } catch (err) {
            sileo.error({ title: retire ? "No pudimos retirarlo" : "No pudimos quitarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ConfirmDialog
            open
            onOpenChange={(open) => !open && onCancel()}
            tag={retire ? "Retirar" : "Quitar"}
            title={retire ? `¿Retiramos «${name}»?` : `¿Quitamos «${name}» de Quality?`}
            description={
                retire
                    ? "Deja de regir y de estar compartido. Quien administra la calidad lo sigue viendo, con todas sus versiones, y puede restaurarlo."
                    : "Deja de aparecer en sus procesos. El archivo sigue en el repositorio y guardamos el cambio en el historial."
            }
            confirmLabel={retire ? "Retirar" : "Quitar"}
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
