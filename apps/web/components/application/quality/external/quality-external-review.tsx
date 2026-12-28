"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useConfirmQualityExternal, useRetireQualityExternal } from "@/hooks/quality/use-quality-external"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { reviewState } from "@/lib/quality-documents"
import { inOneYear } from "@/lib/quality-external"
import type { QualityExternalDocument } from "@/types/quality-external"
import { QualityNextReviewField } from "./quality-external-fields"

/** La pregunta de cada revisión, con sus tres respuestas. */
export function QualityExternalReview({ document, onNewEdition, onRetire }: { document: QualityExternalDocument; onNewEdition: () => void; onRetire: () => void }) {
    const [confirming, setConfirming] = useState(false)
    const isDue = reviewState(document.nextReviewOn) === "due"
    return (
        <section className="space-y-3 rounded-lg border border-border bg-card p-4">
            <div className="space-y-1">
                <h2 className="text-sm font-medium text-foreground">¿Sigue vigente?</h2>
                <p className="text-sm text-muted-foreground">
                    {isDue ? "Ya toca comprobarlo. " : ""}
                    Míralo en la página oficial y cuéntanos qué encontraste.
                </p>
            </div>
            <div className="flex flex-wrap gap-2">
                <Button size="sm" variant={isDue ? "default" : "outline"} onClick={() => setConfirming(true)}>
                    Sigue vigente
                </Button>
                <Button size="sm" variant="outline" onClick={onNewEdition}>
                    Salió una edición nueva
                </Button>
                <Button size="sm" variant="outline" onClick={onRetire}>
                    Ya no aplica
                </Button>
            </div>
            {confirming && <ConfirmValidityDialog document={document} onClose={() => setConfirming(false)} />}
        </section>
    )
}

function ConfirmValidityDialog({ document, onClose }: { document: QualityExternalDocument; onClose: () => void }) {
    const [nextReviewOn, setNextReviewOn] = useState(inOneYear())
    const confirm = useConfirmQualityExternal()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await confirm.mutateAsync({ documentId: document.publicId, nextReviewOn })
            sileo.success({ title: "Anotamos que sigue vigente", description: `Volvemos a preguntar el ${formatDate(nextReviewOn)}.` })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos anotarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !confirm.isPending && onClose()}>
            <DialogContent className="sm:max-w-md">
                <form onSubmit={handleSubmit} className="space-y-5">
                    <DialogHeader>
                        <DialogTitle>Sigue vigente</DialogTitle>
                        <DialogDescription className="break-words">
                            {document.name} · {document.current?.reference}
                        </DialogDescription>
                    </DialogHeader>
                    <QualityNextReviewField value={nextReviewOn} required onChange={setNextReviewOn} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={confirm.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={confirm.isPending || !nextReviewOn}>
                            {confirm.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}

/** Deja de usarse, siempre con el motivo. Conserva sus ediciones. */
export function QualityExternalRetireDialog({ document, onClose, onRetired }: { document: QualityExternalDocument; onClose: () => void; onRetired: () => void }) {
    const [reason, setReason] = useState("")
    const retire = useRetireQualityExternal()

    const handleConfirm = async () => {
        if (!reason.trim()) {
            sileo.error({ title: "Escribe el motivo" })
            return
        }
        try {
            await retire.mutateAsync({ documentId: document.publicId, reason: reason.trim() })
            sileo.success({ title: `Retiramos «${document.name}»`, description: "Conservamos todas sus ediciones." })
            onRetired()
        } catch (err) {
            sileo.error({ title: "No pudimos retirarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ConfirmDialog
            open
            onOpenChange={(open) => !open && onClose()}
            tag="Retirar"
            title={`¿Retiramos «${document.name}»?`}
            description="Los demás dejan de verlo. Quien administra la calidad lo puede restaurar."
            confirmLabel="Retirar"
            isPending={retire.isPending}
            onConfirm={handleConfirm}
        >
            <Field>
                <FieldLabel htmlFor="quality-external-reason">Por qué ya no aplica</FieldLabel>
                <Textarea id="quality-external-reason" value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
            </Field>
        </ConfirmDialog>
    )
}
