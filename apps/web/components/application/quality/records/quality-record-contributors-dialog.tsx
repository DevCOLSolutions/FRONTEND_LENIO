"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useSetQualityRecordContributors } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityPerson } from "@/types/quality"
import { QualityPeoplePicker } from "../quality-people-picker"

/** Quiénes pueden subir registros a un proceso. */
export function QualityRecordContributorsDialog({ processId, contributors, onClose }: { processId: string; contributors: QualityPerson[]; onClose: () => void }) {
    const [userIds, setUserIds] = useState(contributors.map((c) => c.userId))
    const save = useSetQualityRecordContributors()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await save.mutateAsync({ processId, userIds })
            sileo.success({ title: "Guardamos quiénes suben registros" })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>Quién sube registros</DialogTitle>
                        <DialogDescription>El responsable del proceso y administración de calidad ya pueden. Autoriza aquí a los demás.</DialogDescription>
                    </DialogHeader>
                    <QualityPeoplePicker
                        id="quality-record-contributors"
                        label="Personas autorizadas"
                        description="Suben registros aquí y en los subprocesos, y ven solo lo que suben."
                        value={userIds}
                        onChange={setUserIds}
                    />
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={save.isPending}>
                            {save.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
