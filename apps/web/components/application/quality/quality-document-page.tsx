"use client"

import { useState } from "react"
import { useParams } from "next/navigation"
import { Archive, Eye, FilePenLine, FolderInput, RefreshCw, RotateCcw } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityVersions, useRestoreQualityDocument } from "@/hooks/quality/use-quality-approvals"
import { useFillQualityFormat } from "@/hooks/quality/use-quality-forms"
import { useQualityRecordSummary } from "@/hooks/quality/use-quality-records"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { useQualityReturn } from "@/hooks/quality/use-quality-search"
import { usePreviewNode } from "@/hooks/repository/use-preview-node"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { accessNote, removalOptions, toRepoNode, updateLabel } from "@/lib/quality-documents"
import { displayName } from "@/lib/repository/file-kind"
import type { QualityDocumentVersions } from "@/types/quality"
import { QualityDocumentDialog } from "./quality-document-dialog"
import { QualityDocumentDuty } from "./quality-document-duty"
import { QualityDocumentRemove } from "./quality-document-remove"
import { QualityDocumentStatus } from "./quality-document-status"
import { QualityUpdateDialog } from "./quality-update-dialog"
import { QualityVersionList } from "./quality-version-list"
import { QualityVersionReview } from "./quality-version-review"
import { QualityRecordList } from "./records/quality-record-list"

/** La página de un documento, para quien trabaja en él: en qué va, qué puede hacer y todas sus versiones. */
export function QualityDocumentPage() {
    const { nanoId, nodeId } = useParams<{ nanoId: string; nodeId: string }>()
    const versions = useQualityVersions(nodeId)
    const isActive = useQualityStatus().data?.status === "Active"
    const main = versions.data?.document.processes.find((p) => p.isMain)
    const { goBack, backLabel } = useQualityReturn(nanoId, main)

    if (!versions.data) {
        return (
            <ListPageTemplate title="Documento" onBack={goBack} backLabel={backLabel}>
                {versions.isError ? (
                    <ErrorState description={getApiErrorMessage(versions.error)} onRetry={() => versions.refetch()} />
                ) : (
                    <Skeleton className="h-64 w-full rounded-lg" />
                )}
            </ListPageTemplate>
        )
    }
    const { document } = versions.data
    return (
        <ListPageTemplate
            title={[document.code, displayName(toRepoNode(document))].filter(Boolean).join(" · ")}
            description={[
                document.processes.map((p) => p.name).join(", "),
                document.currentSinceUtc && !document.isRetired && `Vigente desde ${formatDate(document.currentSinceUtc)}`,
                accessNote(document),
            ]
                .filter(Boolean)
                .join(" · ")}
            onBack={goBack}
            backLabel={backLabel}
        >
            <QualityDocumentStatus document={document} />
            <DocumentActions data={versions.data} isActive={isActive} onRemoved={goBack} />
            <QualityDocumentDuty data={versions.data} canEdit={isActive && versions.data.canManage && !document.isRetired} />
            <section className="space-y-3">
                <h2 className="text-sm font-medium text-foreground">Versiones</h2>
                <QualityVersionList data={versions.data} />
            </section>
            {document.currentVersion && (
                <section className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Registros hechos con este documento</h2>
                    <QualityRecordList filters={{ documentId: nodeId }} emptyText="Aún no hay ninguno. Aquí aparecen los formatos que se llenan y los archivos que se suben diciendo que salieron de este documento." />
                </section>
            )}
        </ListPageTemplate>
    )
}

type OpenDialog = "update" | "place" | "remove" | null

/** `isActive` es falso con Quality en pausa: se consulta, pero no se cambia. */
function DocumentActions({ data, isActive, onRemoved }: { data: QualityDocumentVersions; isActive: boolean; onRemoved: () => void }) {
    const { document } = data
    const canEdit = isActive && data.canManage
    const preview = usePreviewNode()
    const restore = useRestoreQualityDocument()
    const [dialog, setDialog] = useState<OpenDialog>(null)
    const formats = useQualityRecordSummary(isActive ? document.processes.find((p) => p.isMain)?.publicId : undefined).data?.formats
    const format = formats?.find((f) => f.nodeId === document.nodeId)
    const { fill, isOpening } = useFillQualityFormat()
    const inReview = data.versions.find((v) => v.status === "InReview")
    const close = () => setDialog(null)

    const handleRestore = async () => {
        try {
            await restore.mutateAsync(document.nodeId)
            sileo.success({ title: "Restauramos el documento", description: "Vuelve a regir su última versión." })
        } catch (err) {
            sileo.error({ title: "No pudimos restaurarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <>
            <div className="flex flex-wrap gap-2">
                {isActive && data.canUpdate && !document.isRetired && !inReview && (
                    <Button onClick={() => setDialog("update")}>
                        <RefreshCw className="size-4" />
                        {updateLabel(data)}
                    </Button>
                )}
                {canEdit && document.isRetired && (
                    <Button onClick={handleRestore} disabled={restore.isPending}>
                        <RotateCcw className="size-4" />
                        Restaurar
                    </Button>
                )}
                {format && (
                    <Button variant="outline" onClick={() => fill(format)} disabled={isOpening}>
                        <FilePenLine className="size-4" />
                        Llenar
                    </Button>
                )}
                <Button variant="outline" onClick={() => preview(toRepoNode(document))}>
                    <Eye className="size-4" />
                    Abrir
                </Button>
                {canEdit && !document.isRetired && (
                    <Button variant="outline" onClick={() => setDialog("place")}>
                        <FolderInput className="size-4" />
                        Cambiar de proceso o datos
                    </Button>
                )}
                {canEdit && removalOptions(data).length > 0 && (
                    <Button variant="outline" onClick={() => setDialog("remove")}>
                        <Archive className="size-4" />
                        {document.isRetired || document.currentVersion === null ? "Quitar de Quality" : "Retirar"}
                    </Button>
                )}
            </div>
            {inReview && <QualityVersionReview key={inReview.attempt} data={data} version={inReview} isActive={isActive} />}

            {dialog === "update" && <QualityUpdateDialog data={data} onClose={close} />}
            {dialog === "place" && <QualityDocumentDialog target={{ node: { id: document.nodeId, name: document.name } }} onClose={close} />}
            {dialog === "remove" && <QualityDocumentRemove data={data} onClose={close} onRemoved={onRemoved} />}
        </>
    )
}
