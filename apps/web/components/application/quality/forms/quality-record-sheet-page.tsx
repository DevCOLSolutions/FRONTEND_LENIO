"use client"

import { useMemo } from "react"
import { useParams, useRouter } from "next/navigation"
import { Printer } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FillSheet } from "@/components/application/builderTemplates/renderer/fill-sheet"
import { ListPageTemplate } from "@/components/application/layouts"
import { useQualityRecordSheet } from "@/hooks/quality/use-quality-forms"
import { useQualityRecord } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { sheetVariables } from "@/lib/quality-forms"
import type { QualityFormSheet } from "@/types/quality-forms"
import { QualityRecordBadges } from "../records/quality-record-badges"

/** La hoja de un registro que se llenó en Lenio, como quedó al terminarla. */
export function QualityRecordSheetPage() {
    const { nanoId, recordId } = useParams<{ nanoId: string; recordId: string }>()
    const router = useRouter()
    const detail = useQualityRecord(recordId)
    const sheet = useQualityRecordSheet(recordId)
    const failed = [detail, sheet].find((q) => q.isError)
    const record = detail.data?.record
    const goBack = () => router.push(`/w/${nanoId}/quality${record ? `?process=${record.processId}&tab=records` : ""}`)

    return (
        <ListPageTemplate
            title={record?.name ?? "Registro"}
            description={record && [record.type, formatDate(record.occurredOn), record.period, record.addedBy.name].filter(Boolean).join(" · ")}
            onBack={goBack}
            backLabel={record?.processName ?? "Volver"}
            actions={
                sheet.data && (
                    <Button variant="outline" size="sm" onClick={() => window.print()}>
                        <Printer className="size-4" />
                        Imprimir
                    </Button>
                )
            }
        >
            {failed ? (
                <ErrorState description={getApiErrorMessage(failed.error)} onRetry={() => failed.refetch()} />
            ) : !record || !sheet.data ? (
                <Skeleton className="h-96 w-full rounded-lg" />
            ) : (
                <>
                    <QualityRecordBadges record={record} />
                    <ReadOnlySheet sheet={sheet.data} />
                </>
            )}
        </ListPageTemplate>
    )
}

function ReadOnlySheet({ sheet }: { sheet: QualityFormSheet }) {
    const fill = useMemo(
        () => ({ values: sheet.values, setValue: () => {}, readOnly: true, variables: sheetVariables(sheet, sheet.occurredOn ?? "") }),
        [sheet]
    )
    return <FillSheet root={sheet.content} canvas={sheet.canvas} fill={fill} />
}
