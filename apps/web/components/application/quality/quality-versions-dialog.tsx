"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualityVersions, useRestoreQualityDocument } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityDocumentVersions } from "@/types/quality"
import { QualityDocumentRemove } from "./quality-document-remove"
import { QualityDocumentStatus } from "./quality-document-status"
import { QualityVersionList } from "./quality-version-list"
import { QualityVersionReview } from "./quality-version-review"
import { QualityVersionSubmit } from "./quality-version-submit"

interface VersionsProps {
    nodeId: string
    name: string
    /** Falso con Quality en pausa: se consulta, pero no se cambia. */
    canEdit: boolean
    onClose: () => void
}

/** La vida de un documento: pedir la aprobación, decidir, consultar lo obsoleto y retirarlo. */
export function QualityVersionsDialog({ nodeId, name, canEdit, onClose }: VersionsProps) {
    const versions = useQualityVersions(nodeId)
    const [retiring, setRetiring] = useState(false)

    if (retiring) return <QualityDocumentRemove retire nodeId={nodeId} name={name} onCancel={() => setRetiring(false)} onRemoved={() => setRetiring(false)} />

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Versiones y aprobación</DialogTitle>
                    <DialogDescription className="break-words">
                        {[versions.data?.document.code, versions.data?.document.name ?? name].filter(Boolean).join(" · ")}
                    </DialogDescription>
                </DialogHeader>
                {versions.isError ? (
                    <ErrorState description={getApiErrorMessage(versions.error)} onRetry={() => versions.refetch()} />
                ) : !versions.data ? (
                    <Skeleton className="h-64 w-full rounded-lg" />
                ) : (
                    <div className="space-y-5">
                        <QualityDocumentStatus document={versions.data.document} />
                        {canEdit && <NextStep data={versions.data} onRetire={() => setRetiring(true)} />}
                        <QualityVersionList data={versions.data} />
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}

/** Lo único que se puede hacer según el estado del documento. */
function NextStep({ data, onRetire }: { data: QualityDocumentVersions; onRetire: () => void }) {
    const { document } = data
    const pending = data.versions.find((v) => v.status === "InReview" || v.status === "Returned")

    if (document.isRetired) return <Restore nodeId={document.nodeId} />
    if (pending?.status === "InReview") {
        return <QualityVersionReview key={pending.attempt} nodeId={document.nodeId} version={pending} canApprove={data.canApprove} />
    }
    return (
        <>
            <QualityVersionSubmit document={document} returned={pending} />
            {document.currentVersion !== null && (
                <Button variant="ghost" size="sm" onClick={onRetire}>
                    Retirar sin reemplazo
                </Button>
            )}
        </>
    )
}

function Restore({ nodeId }: { nodeId: string }) {
    const restore = useRestoreQualityDocument()
    const handleRestore = async () => {
        try {
            await restore.mutateAsync(nodeId)
            sileo.success({ title: "Restauramos el documento", description: "Vuelve a regir su última versión aprobada." })
        } catch (err) {
            sileo.error({ title: "No pudimos restaurarlo", description: getApiErrorMessage(err) })
        }
    }
    return (
        <div className="space-y-3 rounded-lg border border-border p-4">
            <p className="text-sm text-muted-foreground">Este documento ya no rige. Lo conservamos con todas sus versiones.</p>
            <Button variant="outline" size="sm" onClick={handleRestore} disabled={restore.isPending}>
                {restore.isPending && <Loader2 className="size-4 animate-spin" />}
                Restaurar
            </Button>
        </div>
    )
}
