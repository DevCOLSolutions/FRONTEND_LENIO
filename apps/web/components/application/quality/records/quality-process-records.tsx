"use client"

import { useState } from "react"
import { FilePenLine, Plus, Upload, UsersRound } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Switch } from "@workspace/ui/components/switch"
import { useFillQualityFormat } from "@/hooks/quality/use-quality-forms"
import { useQualityRecordSummary } from "@/hooks/quality/use-quality-records"
import { getApiErrorMessage } from "@/lib/api/translator"
import { QualityFormDrafts } from "../forms/quality-form-drafts"
import { QualityRecordAddDialog } from "./quality-record-add-dialog"
import { QualityRecordContributorsDialog } from "./quality-record-contributors-dialog"
import { QualityRecordList } from "./quality-record-list"

/** Los registros de un proceso y de los niveles que contiene, un año a la vez. */
export function QualityProcessRecords({ processId }: { processId: string }) {
    const summary = useQualityRecordSummary(processId)
    const [chosenYear, setChosenYear] = useState<string | null>(null)
    const [withVoided, setWithVoided] = useState(false)
    const { fill, isOpening } = useFillQualityFormat()
    const [dialog, setDialog] = useState<"add" | "contributors" | null>(null)

    if (summary.isError) return <ErrorState description={getApiErrorMessage(summary.error)} onRetry={() => summary.refetch()} />
    if (!summary.data) return <Skeleton className="h-24 w-full rounded-lg" />
    const { years, currentYear, canAdd, canLead, contributors, formats } = summary.data
    const year = years.find((y) => y.key === chosenYear) ?? years.find((y) => y.key === currentYear)

    return (
        <div className="space-y-4">
            <QualityFormDrafts processId={processId} />
            <div className="flex flex-wrap items-center justify-between gap-2">
                {year ? (
                    <Select value={year.key} onValueChange={setChosenYear}>
                        <SelectTrigger aria-label="Año" className="min-w-44">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map((y) => (
                                <SelectItem key={y.key} value={y.key}>
                                    {y.name} ({y.count})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <h3 className="text-sm font-medium text-foreground">Registros</h3>
                )}
                <div className="flex flex-wrap gap-2">
                    {canLead && canAdd && (
                        <Button variant="ghost" size="sm" onClick={() => setDialog("contributors")}>
                            <UsersRound className="size-4" />
                            Quién sube
                        </Button>
                    )}
                    {formats.length > 0 ? (
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="outline" size="sm" disabled={!year || isOpening}>
                                    <Plus className="size-4" />
                                    Agregar registro
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="max-h-80 max-w-80 overflow-y-auto">
                                {canAdd && (
                                    <>
                                        <DropdownMenuItem onSelect={() => setDialog("add")}>
                                            <Upload />
                                            Subir archivo
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                    </>
                                )}
                                <DropdownMenuLabel>Llenar un formato</DropdownMenuLabel>
                                {formats.map((format) => (
                                    <DropdownMenuItem key={format.nodeId} onSelect={() => fill(format)}>
                                        <FilePenLine />
                                        <span className="min-w-0 break-words">{[format.code, format.name].filter(Boolean).join(" · ")}</span>
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    ) : (
                        canAdd && (
                            <Button variant="outline" size="sm" onClick={() => setDialog("add")} disabled={!year}>
                                <Plus className="size-4" />
                                Agregar registro
                            </Button>
                        )
                    )}
                </div>
            </div>

            {year ? (
                <QualityRecordList
                    key={year.key}
                    filters={{ processId, year: year.key, includeVoided: withVoided }}
                    processId={processId}
                    emptyText="Aún no tenemos registros en este año. Aquí van las actas, los informes y las demás pruebas de lo que se hizo."
                />
            ) : (
                <p className="text-sm text-muted-foreground">Este proceso agrupa sus registros por año lectivo. Primero crea uno en el espacio.</p>
            )}

            {(canLead || canAdd) && year && (
                <div className="flex items-center gap-2">
                    <Switch id="quality-records-voided" checked={withVoided} onCheckedChange={setWithVoided} />
                    <Label htmlFor="quality-records-voided" className="text-xs font-normal text-muted-foreground">
                        Mostrar anulados
                    </Label>
                </div>
            )}

            {dialog === "add" && <QualityRecordAddDialog processId={processId} summary={summary.data} onClose={() => setDialog(null)} onAdded={setChosenYear} />}
            {dialog === "contributors" && <QualityRecordContributorsDialog processId={processId} contributors={contributors} onClose={() => setDialog(null)} />}
        </div>
    )
}
