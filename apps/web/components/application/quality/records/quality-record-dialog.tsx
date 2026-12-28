"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Ban, Eye, UsersRound } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useOpenQualityFile } from "@/hooks/quality/use-quality-files"
import { recordFilePath, useQualityRecord } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatBytes } from "@/lib/bytesFormat"
import { formatDate, formatDateTime } from "@/lib/dateFormat"
import { recordSourceLabel } from "@/lib/quality-records"
import type { QualityRecordDetail } from "@/types/quality-records"
import { Datum } from "../quality-process-summary"
import { QualityRecordAccessForm } from "./quality-record-access-form"
import { QualityRecordBadges } from "./quality-record-badges"
import { QualityRecordVoidForm } from "./quality-record-void-form"

type Step = "view" | "access" | "void"

/** Un registro: sus datos, su archivo, quién lo ve y cómo anularlo. */
export function QualityRecordDialog({ recordId, onClose }: { recordId: string; onClose: () => void }) {
    const detail = useQualityRecord(recordId)
    const [step, setStep] = useState<Step>("view")

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle className="break-words">{detail.data?.record.name ?? "Registro"}</DialogTitle>
                    <DialogDescription>{detail.data ? `${detail.data.record.type} · ${detail.data.record.processName} · ${detail.data.record.year}` : "Buscamos sus datos."}</DialogDescription>
                </DialogHeader>
                {detail.isError ? (
                    <ErrorState description={getApiErrorMessage(detail.error)} onRetry={() => detail.refetch()} />
                ) : !detail.data ? (
                    <Skeleton className="h-40 w-full rounded-lg" />
                ) : step === "access" ? (
                    <QualityRecordAccessForm detail={detail.data} onCancel={() => setStep("view")} onSaved={onClose} />
                ) : step === "void" ? (
                    <QualityRecordVoidForm record={detail.data.record} onCancel={() => setStep("view")} onVoided={onClose} />
                ) : (
                    <RecordView detail={detail.data} onStep={setStep} />
                )}
            </DialogContent>
        </Dialog>
    )
}

function RecordView({ detail, onStep }: { detail: QualityRecordDetail; onStep: (step: Step) => void }) {
    const { record, viewers, canChangeAccess, canVoid } = detail
    const { nanoId } = useParams<{ nanoId: string }>()
    const open = useOpenQualityFile()

    const handleOpen = async () => {
        try {
            await open(recordFilePath(record.publicId))
        } catch (err) {
            sileo.error({ title: "No pudimos abrir el archivo", description: getApiErrorMessage(err) })
        }
    }

    const audience = record.visibleToAll
        ? "Todo el colegio"
        : [record.isReserved ? "Quien lo agregó y el responsable del proceso" : "Quien lo agregó, el responsable del proceso y administración de calidad", ...viewers.map((v) => v.name)].join(", ")

    return (
        <>
            <QualityRecordBadges record={record} />
            {record.voided && (
                <div className="space-y-1 rounded-lg border border-border bg-muted/40 px-4 py-3">
                    <p className="text-sm break-words text-foreground">Anulado: {record.voided.reason}</p>
                    <p className="text-xs text-muted-foreground">{record.voided.by.name} · {formatDateTime(record.voided.atUtc)}</p>
                </div>
            )}
            <dl className="grid gap-4 sm:grid-cols-2">
                <Datum label="Cuándo ocurrió">{formatDate(record.occurredOn)}</Datum>
                {record.period && <Datum label="Periodo">{record.period}</Datum>}
                <Datum label={record.isFilledForm ? "Lo llenó" : "Lo subió"}>{record.addedBy.name}, el {formatDate(record.addedAtUtc)}</Datum>
                {!record.isFilledForm && <Datum label="Archivo">{record.fileName} ({formatBytes(record.sizeInBytes)})</Datum>}
                {record.source && (
                    <Datum label={record.isFilledForm ? "Formato" : "Se hizo con"}>
                        {record.source.nodeId ? (
                            <Link href={`/w/${nanoId}/quality/documents/${record.source.nodeId}`} className="underline underline-offset-4 hover:text-foreground">
                                {recordSourceLabel(record.source)}
                            </Link>
                        ) : (
                            recordSourceLabel(record.source)
                        )}
                    </Datum>
                )}
                {canChangeAccess && <Datum label="Quién lo ve" className="sm:col-span-2">{audience}</Datum>}
            </dl>
            <div className="flex flex-wrap gap-2">
                {record.isFilledForm ? (
                    <Button size="sm" asChild>
                        <Link href={`/w/${nanoId}/quality/records/${record.publicId}`}>
                            <Eye className="size-4" />
                            Abrir
                        </Link>
                    </Button>
                ) : (
                    <Button size="sm" onClick={handleOpen}>
                        <Eye className="size-4" />
                        Abrir archivo
                    </Button>
                )}
                {canChangeAccess && (
                    <Button variant="outline" size="sm" onClick={() => onStep("access")}>
                        <UsersRound className="size-4" />
                        Cambiar quién lo ve
                    </Button>
                )}
                {canVoid && (
                    <Button variant="ghost" size="sm" onClick={() => onStep("void")}>
                        <Ban className="size-4" />
                        Anular
                    </Button>
                )}
            </div>
        </>
    )
}
