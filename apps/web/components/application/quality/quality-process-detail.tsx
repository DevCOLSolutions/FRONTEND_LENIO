"use client"

import { useState } from "react"
import { Archive, Pencil, Plus, RotateCcw } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Textarea } from "@workspace/ui/components/textarea"
import { useRestoreQualityProcess, useRetireQualityProcess } from "@/hooks/quality/use-quality"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PROCESS_KIND_LABEL, childKind } from "@/lib/quality"
import type { QualityProcessTab } from "@/hooks/quality/use-quality-selection"
import type { QualityProcess } from "@/types/quality"
import { QualityProcessPanel } from "./quality-process-panel"

interface DetailProps {
    process: QualityProcess
    canEdit: boolean
    tab: QualityProcessTab
    onTabChange: (tab: QualityProcessTab) => void
    onSelect: (publicId: string) => void
    onEdit: () => void
    onAddChild: () => void
}

/** El proceso elegido, con las acciones de quien administra la calidad. */
export function QualityProcessDetail({ process, canEdit, tab, onTabChange, onSelect, onEdit, onAddChild }: DetailProps) {
    const [retiring, setRetiring] = useState(false)
    const [reason, setReason] = useState("")
    const retire = useRetireQualityProcess()
    const restore = useRestoreQualityProcess()
    const child = childKind(process.kind)

    const handleRetire = async () => {
        if (!reason.trim()) {
            sileo.error({ title: "Escribe por qué lo retiras" })
            return
        }
        try {
            await retire.mutateAsync({ processId: process.publicId, reason: reason.trim() })
            setRetiring(false)
            setReason("")
            sileo.success({ title: `Retiramos «${process.name}»`, description: "Puedes encontrarlo en «Ver retirados» y restaurarlo." })
        } catch (err) {
            sileo.error({ title: "No pudimos retirarlo", description: getApiErrorMessage(err) })
        }
    }

    const handleRestore = async () => {
        try {
            await restore.mutateAsync(process.publicId)
            sileo.success({ title: `Restauramos «${process.name}»` })
        } catch (err) {
            sileo.error({ title: "No pudimos restaurarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <>
            <QualityProcessPanel
                process={process}
                tab={tab}
                onTabChange={onTabChange}
                onSelect={onSelect}
                manages
                canEdit={canEdit}
                actions={
                    canEdit && (
                        <div className="flex flex-wrap gap-2">
                            {process.isRetired ? (
                                <Button variant="outline" size="sm" onClick={handleRestore} disabled={restore.isPending}>
                                    <RotateCcw className="size-4" />
                                    Restaurar
                                </Button>
                            ) : (
                                <>
                                    <Button variant="outline" size="sm" onClick={onEdit}>
                                        <Pencil className="size-4" />
                                        Editar
                                    </Button>
                                    {child && (
                                        <Button variant="outline" size="sm" onClick={onAddChild}>
                                            <Plus className="size-4" />
                                            Agregar {PROCESS_KIND_LABEL[child].toLowerCase()}
                                        </Button>
                                    )}
                                    <Button variant="ghost" size="sm" onClick={() => setRetiring(true)}>
                                        <Archive className="size-4" />
                                        Retirar
                                    </Button>
                                </>
                            )}
                        </div>
                    )
                }
            />

            <ConfirmDialog
                open={retiring}
                onOpenChange={setRetiring}
                tag="Retirar"
                title={`¿Retiramos «${process.name}»?`}
                description="Deja de aparecer en el árbol, pero conservamos sus datos y su historial. Puedes restaurarlo después."
                confirmLabel="Retirar"
                isPending={retire.isPending}
                onConfirm={handleRetire}
            >
                <Field>
                    <FieldLabel htmlFor="quality-retire-reason">Motivo</FieldLabel>
                    <Textarea id="quality-retire-reason" value={reason} maxLength={500} onChange={(e) => setReason(e.target.value)} />
                </Field>
            </ConfirmDialog>
        </>
    )
}
