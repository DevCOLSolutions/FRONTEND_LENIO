"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { DialogFooter } from "@workspace/ui/components/dialog"
import { useChangeQualityRecordAccess } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityRecordDetail, QualityRecordSharing } from "@/types/quality-records"
import { QualityRecordAccessFields } from "./quality-record-access-fields"

/** Cambia quién ve un registro. Queda en el historial. */
export function QualityRecordAccessForm({ detail, onCancel, onSaved }: { detail: QualityRecordDetail; onCancel: () => void; onSaved: () => void }) {
    const { record, viewers, canOpenToAll } = detail
    const [sharing, setSharing] = useState<QualityRecordSharing>({
        containsStudentData: record.containsStudentData,
        isReserved: record.isReserved,
        visibleToAll: record.visibleToAll,
        viewerUserIds: viewers.map((v) => v.userId),
    })
    const save = useChangeQualityRecordAccess()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await save.mutateAsync({ recordId: record.publicId, sharing })
            sileo.success({ title: "Cambiamos quién lo ve" })
            onSaved()
        } catch (err) {
            sileo.error({ title: "No pudimos cambiarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <QualityRecordAccessFields sharing={sharing} canOpenToAll={canOpenToAll} lockStudentData={record.containsStudentData && !canOpenToAll} onChange={setSharing} />
            <DialogFooter>
                <Button type="button" variant="outline" onClick={onCancel} disabled={save.isPending}>
                    Cancelar
                </Button>
                <Button type="submit" disabled={save.isPending}>
                    {save.isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar
                </Button>
            </DialogFooter>
        </form>
    )
}
