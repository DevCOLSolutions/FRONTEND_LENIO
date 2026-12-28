"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useCreateQualityExternal } from "@/hooks/quality/use-quality-external"
import { getApiErrorMessage } from "@/lib/api/translator"
import { inOneYear } from "@/lib/quality-external"
import type { QualityEditionInput, QualityExternalSheet } from "@/types/quality-external"
import { QualityPersonSelect } from "../quality-person-select"
import { QualityEditionFields, QualityExternalCopyFields, QualityExternalNameFields, QualityNextReviewField } from "./quality-external-fields"

interface CreateDialogProps {
    processId: string
    onClose: () => void
    onCreated: (documentId: string) => void
}

/** Registra un documento externo en un proceso. Los demás lo ven cuando alguien confirma que el colegio lo adopta. */
export function QualityExternalCreateDialog({ processId, onClose, onCreated }: CreateDialogProps) {
    const [sheet, setSheet] = useState<QualityExternalSheet>({
        name: "", issuer: "", mainProcessId: processId, relatedProcessIds: [], isCopyrighted: false, copyLocation: null, responsibleUserId: null,
    })
    const [edition, setEdition] = useState<QualityEditionInput>({ reference: "", issuedOn: "", officialUrl: "", nextReviewOn: inOneYear() })
    const create = useCreateQualityExternal()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const created = (await create.mutateAsync({
                sheet: { ...sheet, copyLocation: (sheet.isCopyrighted && sheet.copyLocation?.trim()) || null },
                edition: { ...edition, file: sheet.isCopyrighted ? undefined : edition.file },
            })) as { publicId: string }
            sileo.success({ title: "Registramos el documento", description: "Falta que alguien confirme que el colegio lo adopta." })
            onClose()
            onCreated(created.publicId)
        } catch (err) {
            sileo.error({ title: "No pudimos registrarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !create.isPending && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Documento externo</DialogTitle>
                        <DialogDescription>Una ley, una guía o una norma que el colegio usa pero no escribe.</DialogDescription>
                    </DialogHeader>
                    <QualityExternalNameFields sheet={sheet} onChange={(change) => setSheet({ ...sheet, ...change })} />
                    <QualityEditionFields edition={edition} canUpload={!sheet.isCopyrighted} onChange={(change) => setEdition({ ...edition, ...change })} />
                    <QualityExternalCopyFields sheet={sheet} onChange={(change) => setSheet({ ...sheet, ...change })} />
                    <QualityPersonSelect
                        id="quality-external-responsible"
                        label="Responsable"
                        emptyLabel="El del proceso"
                        description="Comprueba que siga vigente."
                        value={sheet.responsibleUserId}
                        onChange={(responsibleUserId) => setSheet({ ...sheet, responsibleUserId })}
                    />
                    <QualityNextReviewField value={edition.nextReviewOn} onChange={(nextReviewOn) => setEdition({ ...edition, nextReviewOn })} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={create.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={create.isPending}>
                            {create.isPending && <Loader2 className="size-4 animate-spin" />}
                            Registrar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
