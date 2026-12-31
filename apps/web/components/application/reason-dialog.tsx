"use client"

import { useState } from "react"
import { ConfirmDialog, type ConfirmDialogProps } from "@workspace/ui/components/confirm-dialog"
import { Field, FieldError, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"

interface ReasonDialogProps extends Omit<ConfirmDialogProps, "open" | "onOpenChange" | "onConfirm" | "children" | "confirmText"> {
    onClose: () => void
    onConfirm: (reason: string) => void | Promise<void>
}

/** Confirma algo que queda en el historial con su motivo. Se monta al abrirlo, para que el motivo empiece vacío. */
export function ReasonDialog({ onClose, onConfirm, ...dialog }: ReasonDialogProps) {
    const [reason, setReason] = useState("")
    const [isMissing, setIsMissing] = useState(false)

    return (
        <ConfirmDialog
            {...dialog}
            open
            onOpenChange={(open) => !open && onClose()}
            onConfirm={() => (reason.trim() ? onConfirm(reason.trim()) : setIsMissing(true))}
        >
            <Field data-invalid={isMissing || undefined}>
                <FieldLabel htmlFor="reason">Motivo</FieldLabel>
                <Textarea
                    id="reason"
                    value={reason}
                    maxLength={500}
                    aria-invalid={isMissing}
                    onChange={(e) => {
                        setReason(e.target.value)
                        setIsMissing(false)
                    }}
                />
                {isMissing && <FieldError>Escribe el motivo.</FieldError>}
            </Field>
        </ConfirmDialog>
    )
}
