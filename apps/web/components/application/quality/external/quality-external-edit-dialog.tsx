"use client"

import { useMemo, useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useUpdateQualityExternal } from "@/hooks/quality/use-quality-external"
import { getApiErrorMessage } from "@/lib/api/translator"
import { initialPlacement, processOptions } from "@/lib/quality-documents"
import type { QualityExternalDetail, QualityExternalSheet } from "@/types/quality-external"
import { QualityPersonSelect } from "../quality-person-select"
import { QualityMainProcessField, QualityRelatedProcessesField } from "../quality-process-fields"
import { QualityExternalCopyFields, QualityExternalNameFields, QualityNextReviewField } from "./quality-external-fields"

/** Cambia la ficha. La edición no se cambia aquí: se propone otra. */
export function QualityExternalEditDialog({ data: { document, editions }, onClose }: { data: QualityExternalDetail; onClose: () => void }) {
    const placement = initialPlacement(document.processes)
    const own = document.responsibleIsFromProcess ? null : document.responsible
    const [sheet, setSheet] = useState<QualityExternalSheet>({
        name: document.name,
        issuer: document.issuer,
        mainProcessId: placement.main,
        relatedProcessIds: placement.related,
        isCopyrighted: document.isCopyrighted,
        copyLocation: document.copyLocation,
        responsibleUserId: own?.userId ?? null,
    })
    const [nextReviewOn, setNextReviewOn] = useState(document.nextReviewOn ?? "")
    const { data: processes = [] } = useQualityProcesses(false)
    const groups = useMemo(() => processOptions(processes, document.processes), [processes, document.processes])
    const update = useUpdateQualityExternal()
    const change = (part: Partial<QualityExternalSheet>) => setSheet({ ...sheet, ...part })
    const losesFiles = sheet.isCopyrighted && !document.isCopyrighted && editions.some((e) => e.fileName)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await update.mutateAsync({
                documentId: document.publicId,
                sheet: {
                    ...sheet,
                    relatedProcessIds: sheet.relatedProcessIds.filter((id) => id !== sheet.mainProcessId),
                    copyLocation: (sheet.isCopyrighted && sheet.copyLocation?.trim()) || null,
                },
                nextReviewOn: nextReviewOn || null,
            })
            sileo.success({ title: "Guardamos los cambios" })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !update.isPending && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Datos del documento</DialogTitle>
                        <DialogDescription>Si salió otra edición, no la cambies aquí: proponla desde su página.</DialogDescription>
                    </DialogHeader>
                    <QualityExternalNameFields sheet={sheet} onChange={change} />
                    <QualityExternalCopyFields
                        sheet={sheet}
                        warning={losesFiles ? "Al guardar borraremos los archivos de todas sus ediciones. No se pueden recuperar." : undefined}
                        onChange={change}
                    />
                    <QualityPersonSelect
                        id="quality-external-responsible"
                        label="Responsable"
                        emptyLabel="El del proceso"
                        description="Comprueba que siga vigente."
                        value={sheet.responsibleUserId}
                        saved={own}
                        onChange={(responsibleUserId) => change({ responsibleUserId })}
                    />
                    <QualityNextReviewField value={nextReviewOn} onChange={setNextReviewOn} />
                    <QualityMainProcessField groups={groups} main={sheet.mainProcessId} onChange={(mainProcessId) => change({ mainProcessId })} />
                    <QualityRelatedProcessesField groups={groups} main={sheet.mainProcessId} related={sheet.relatedProcessIds} onChange={(relatedProcessIds) => change({ relatedProcessIds })} />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={update.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={update.isPending || !sheet.mainProcessId}>
                            {update.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
