"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useProposeQualityEdition } from "@/hooks/quality/use-quality-external"
import { getApiErrorMessage } from "@/lib/api/translator"
import { inOneYear } from "@/lib/quality-external"
import type { QualityEditionInput, QualityExternalDetail } from "@/types/quality-external"
import { QualityEditionFields, QualityNextReviewField } from "./quality-external-fields"

/** Propone otra edición, o corrige la que devolvieron. La anterior sigue vigente hasta que adopten esta. */
export function QualityEditionDialog({ data: { document, editions }, onClose }: { data: QualityExternalDetail; onClose: () => void }) {
    const returned = editions.find((e) => e.status === "Returned")
    const [edition, setEdition] = useState<QualityEditionInput>({
        reference: returned?.reference ?? "",
        issuedOn: returned?.issuedOn ?? "",
        officialUrl: returned?.officialUrl ?? "",
        nextReviewOn: returned?.nextReviewOn ?? (document.current ? inOneYear() : (document.nextReviewOn ?? "")),
    })
    const propose = useProposeQualityEdition()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await propose.mutateAsync({ documentId: document.publicId, edition })
            sileo.success({
                title: "La enviamos para que la adopten",
                description: document.current ? `Mientras tanto sigue vigente «${document.current.reference}».` : undefined,
            })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos enviarla", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !propose.isPending && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>{returned ? "Corregir y reenviar" : "Edición nueva"}</DialogTitle>
                        <DialogDescription className="break-words">{document.name}</DialogDescription>
                    </DialogHeader>
                    {returned?.returnReason && (
                        <p className="rounded-lg border border-border p-3 text-sm break-words text-foreground">
                            {returned.decidedBy?.name ?? "Quien la revisó"} pidió: {returned.returnReason}
                        </p>
                    )}
                    <QualityEditionFields
                        edition={edition}
                        canUpload={!document.isCopyrighted}
                        keepsFile={Boolean(returned?.fileName)}
                        onChange={(change) => setEdition({ ...edition, ...change })}
                    />
                    <QualityNextReviewField value={edition.nextReviewOn} onChange={(nextReviewOn) => setEdition({ ...edition, nextReviewOn })} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={propose.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={propose.isPending}>
                            {propose.isPending && <Loader2 className="size-4 animate-spin" />}
                            Enviar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
