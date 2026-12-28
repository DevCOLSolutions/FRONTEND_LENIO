"use client"

import { ClipboardCheck } from "lucide-react"
import { EmptyState } from "@workspace/ui/components/empty-state"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { usePendingQualityDocuments, useQualityDocumentsToReview } from "@/hooks/quality/use-quality-approvals"
import { getApiErrorMessage } from "@/lib/api/translator"
import { QualityPendingList, QualityToReviewList } from "./quality-document-links"

/** Lo que espera a alguien: aprobaciones, correcciones y documentos que toca volver a revisar. */
export function QualityPendingPage() {
    return (
        <ListPageTemplate title="Pendientes" description="Lo que espera una aprobación o una corrección, y los documentos que toca volver a revisar.">
            <QualityPending showEmpty />
        </ListPageTemplate>
    )
}

/** Los pendientes de la persona. Sin `showEmpty` no ocupa lugar cuando no hay. */
export function QualityPending({ showEmpty }: { showEmpty?: boolean }) {
    const pending = usePendingQualityDocuments()
    const toReview = useQualityDocumentsToReview()
    const failed = [pending, toReview].find((q) => q.isError)
    if (failed) return <ErrorState description={getApiErrorMessage(failed.error)} onRetry={() => failed.refetch()} />
    if (!pending.data || !toReview.data) return showEmpty ? <Skeleton className="h-24 w-full rounded-lg" /> : null
    if (pending.data.length + toReview.data.length === 0) {
        return showEmpty ? (
            <EmptyState icon={<ClipboardCheck />} title="No hay nada pendiente" description="Aquí aparecerá lo que alguien envíe a aprobación y los documentos por revisar." />
        ) : null
    }
    return (
        <>
            {pending.data.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Por aprobar o corregir</h2>
                    <QualityPendingList items={pending.data} />
                </section>
            )}
            {toReview.data.length > 0 && (
                <section className="space-y-3">
                    <h2 className="text-sm font-medium text-foreground">Por volver a revisar</h2>
                    <QualityToReviewList documents={toReview.data} />
                </section>
            )}
        </>
    )
}
