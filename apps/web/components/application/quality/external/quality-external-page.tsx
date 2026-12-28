"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Archive, Pencil, RefreshCw, RotateCcw } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityStatus } from "@/hooks/quality/use-quality"
import { useQualityExternalDocument, useRestoreQualityExternal } from "@/hooks/quality/use-quality-external"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { externalStatuses } from "@/lib/quality-external"
import type { QualityExternalDetail } from "@/types/quality-external"
import { Datum } from "../quality-process-summary"
import { QualityEditionDialog } from "./quality-edition-dialog"
import { QualityEditionList } from "./quality-edition-list"
import { QualityExternalAdoption } from "./quality-external-adoption"
import { QualityExternalEditDialog } from "./quality-external-edit-dialog"
import { QualityExternalRetireDialog, QualityExternalReview } from "./quality-external-review"

/** La página de un documento externo, para quien trabaja en él: si el colegio lo adopta, si sigue vigente y sus ediciones. */
export function QualityExternalPage() {
    const { nanoId, documentId } = useParams<{ nanoId: string; documentId: string }>()
    const router = useRouter()
    const detail = useQualityExternalDocument(documentId)
    const isActive = useQualityStatus().data?.status === "Active"
    const main = detail.data?.document.processes.find((p) => p.isMain)
    const goBack = () => router.push(`/w/${nanoId}/quality${main ? `?process=${main.publicId}&tab=documents` : ""}`)

    if (!detail.data) {
        return (
            <ListPageTemplate title="Documento externo" onBack={goBack} backLabel="Mapa de procesos">
                {detail.isError ? (
                    <ErrorState description={getApiErrorMessage(detail.error)} onRetry={() => detail.refetch()} />
                ) : (
                    <Skeleton className="h-64 w-full rounded-lg" />
                )}
            </ListPageTemplate>
        )
    }
    const { document } = detail.data
    return (
        <ListPageTemplate
            title={document.name}
            description={[document.issuer, document.processes.map((p) => p.name).join(", ")].filter(Boolean).join(" · ")}
            onBack={goBack}
            backLabel={main?.name ?? "Mapa de procesos"}
        >
            <span className="flex flex-wrap gap-1.5">
                <Badge variant="outline">Externo</Badge>
                {externalStatuses(document).map((status) => (
                    <Badge key={status.label} variant={status.tone}>
                        {status.label}
                    </Badge>
                ))}
            </span>
            <ExternalActions data={detail.data} isActive={isActive} onLeave={goBack} />
            <ExternalSummary data={detail.data} />
            <section className="space-y-3">
                <h2 className="text-sm font-medium text-foreground">Ediciones</h2>
                <QualityEditionList data={detail.data} />
            </section>
        </ListPageTemplate>
    )
}

function ExternalSummary({ data: { document, approver, confirmedBy } }: { data: QualityExternalDetail }) {
    return (
        <dl className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-3">
            <Datum label="Responsable">
                {document.responsible ? `${document.responsible.name}${document.responsibleIsFromProcess ? " (el del proceso)" : ""}` : "Sin asignar"}
            </Datum>
            <Datum label="Quién decide si se adopta">{approver?.name ?? "Quien administra la calidad"}</Datum>
            <Datum label="Próxima revisión">{document.nextReviewOn ? formatDate(document.nextReviewOn) : "Sin fecha"}</Datum>
            {document.confirmedAtUtc && (
                <Datum label="Última comprobación">{[formatDate(document.confirmedAtUtc), confirmedBy?.name].filter(Boolean).join(" · ")}</Datum>
            )}
            {document.isCopyrighted && <Datum label="Tiene derechos de autor">{document.copyLocation ? `La copia está en: ${document.copyLocation}` : "No guardamos el archivo"}</Datum>}
        </dl>
    )
}

type OpenDialog = "edition" | "edit" | "retire" | null

/** `isActive` es falso con Quality en pausa: se consulta, pero no se cambia. */
function ExternalActions({ data, isActive, onLeave }: { data: QualityExternalDetail; isActive: boolean; onLeave: () => void }) {
    const { document } = data
    const [dialog, setDialog] = useState<OpenDialog>(null)
    const restore = useRestoreQualityExternal()
    const proposed = document.isRetired ? undefined : data.editions.find((e) => e.status === "InReview")
    const canUpdate = isActive && data.canUpdate && !document.isRetired
    const canManage = isActive && data.canManage
    const close = () => setDialog(null)

    const handleRestore = async () => {
        try {
            await restore.mutateAsync(document.publicId)
            sileo.success({ title: "Restauramos el documento" })
        } catch (err) {
            sileo.error({ title: "No pudimos restaurarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <>
            {proposed && <QualityExternalAdoption key={proposed.attempt} data={data} edition={proposed} isActive={isActive} />}
            {canUpdate && document.current && !document.pendingStatus && (
                <QualityExternalReview document={document} onNewEdition={() => setDialog("edition")} onRetire={() => setDialog("retire")} />
            )}
            <div className="flex flex-wrap gap-2 empty:hidden">
                {canUpdate && document.pendingStatus === "Returned" && (
                    <Button onClick={() => setDialog("edition")}>
                        <RefreshCw className="size-4" />
                        Corregir y reenviar
                    </Button>
                )}
                {canManage && document.isRetired && (
                    <Button onClick={handleRestore} disabled={restore.isPending}>
                        <RotateCcw className="size-4" />
                        Restaurar
                    </Button>
                )}
                {canManage && !document.isRetired && (
                    <Button variant="outline" onClick={() => setDialog("edit")}>
                        <Pencil className="size-4" />
                        Cambiar datos
                    </Button>
                )}
                {canUpdate && document.pendingStatus && (
                    <Button variant="outline" onClick={() => setDialog("retire")}>
                        <Archive className="size-4" />
                        Retirar
                    </Button>
                )}
            </div>

            {dialog === "edition" && <QualityEditionDialog data={data} onClose={close} />}
            {dialog === "edit" && <QualityExternalEditDialog data={data} onClose={close} />}
            {/* Quien no administra deja de tener acceso al retirarlo */}
            {dialog === "retire" && <QualityExternalRetireDialog document={document} onClose={close} onRetired={data.canManage ? close : onLeave} />}
        </>
    )
}
