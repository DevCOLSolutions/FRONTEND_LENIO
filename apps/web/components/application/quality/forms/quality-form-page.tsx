"use client"

import { useCallback, useMemo, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Check, Loader2, Printer, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { FillSheet } from "@/components/application/builderTemplates/renderer/fill-sheet"
import { ListPageTemplate } from "@/components/application/layouts"
import { useFillValues, type FillValues } from "@/hooks/builderTemplate/use-fill-values"
import { useDiscardQualityForm, useQualityForm, useSaveQualityForm } from "@/hooks/quality/use-quality-forms"
import { useQualityRecordSummary } from "@/hooks/quality/use-quality-records"
import { useToday } from "@/hooks/use-today"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatSavedAt } from "@/lib/dateFormat"
import { hasPlanContent } from "@/lib/plan-content"
import { sheetVariables } from "@/lib/quality-forms"
import type { QualityForm } from "@/types/quality-forms"
import { QualityFormFinishDialog } from "./quality-form-finish-dialog"

/** Llenar un formato del colegio. Se guarda solo; al terminarlo queda como registro. */
export function QualityFormPage() {
    const { nanoId, formId } = useParams<{ nanoId: string; formId: string }>()
    const router = useRouter()
    const form = useQualityForm(formId)
    const process = form.data?.draft
    const goBack = () => router.push(`/w/${nanoId}/quality${process ? `?process=${process.processId}&tab=records` : ""}`)

    if (form.data) return <FormSheet key={formId} form={form.data} onLeave={goBack} />
    return (
        <ListPageTemplate title="Llenar formato" onBack={goBack} backLabel="Volver">
            {form.isError ? (
                <ErrorState description={getApiErrorMessage(form.error)} onRetry={() => form.refetch()} />
            ) : (
                <Skeleton className="h-96 w-full rounded-lg" />
            )}
        </ListPageTemplate>
    )
}

function FormSheet({ form, onLeave }: { form: QualityForm; onLeave: () => void }) {
    const { draft, sheet, currentVersion, canFinish } = form
    const today = useToday()
    const summary = useQualityRecordSummary(draft.processId)
    const save = useSaveQualityForm(draft.publicId)
    const discard = useDiscardQualityForm()
    const { mutate } = save
    const saveValues = useCallback((values: FillValues) => mutate({ values }), [mutate])
    const { values, setValue, dirty, discardPending } = useFillValues(sheet.values, saveValues)
    const [name, setName] = useState(draft.name)
    const [dialog, setDialog] = useState<"finish" | "discard" | null>(null)

    const fill = useMemo(
        () => ({ values, setValue, readOnly: !canFinish, variables: sheetVariables(sheet, today) }),
        [values, setValue, canFinish, sheet, today]
    )
    const written = hasPlanContent(values)
    const saving = dirty || save.isPending

    const saveName = () => {
        const next = name.trim()
        if (!next) setName(draft.name)
        else if (next !== draft.name) mutate({ name: next })
    }

    const handleDiscard = async () => {
        discardPending()
        try {
            await discard.mutateAsync(draft.publicId)
            sileo.success({ title: "Descartamos la hoja" })
            onLeave()
        } catch (err) {
            sileo.error({ title: "No pudimos descartarla", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ListPageTemplate
            title={draft.documentName}
            description={`${draft.processName} · Versión ${draft.version}`}
            onBack={onLeave}
            backLabel={draft.processName}
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <span className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
                        {saving ? <Loader2 className="size-3.5 animate-spin" /> : written && !save.isError ? <Check className="size-3.5" /> : null}
                        {saving ? "Guardando…" : save.isError ? "No se guardó" : written ? formatSavedAt(draft.savedAtUtc) : null}
                    </span>
                    <Button variant="ghost" size="sm" onClick={() => window.print()}>
                        <Printer className="size-4" />
                        Imprimir
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setDialog("discard")}>
                        <Trash2 className="size-4" />
                        Descartar
                    </Button>
                    {canFinish && (
                        <Button size="sm" onClick={() => setDialog("finish")} disabled={!written || !summary.data}>
                            <Check className="size-4" />
                            Terminar
                        </Button>
                    )}
                </div>
            }
        >
            {(currentVersion || !canFinish) && (
                <p className="rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-foreground">
                    {canFinish
                        ? `Este formato ya va en la versión ${currentVersion}. Esta hoja sigue con la ${draft.version}, con la que empezaste.`
                        : "Ya no puedes guardar registros en este proceso. Lo que escribiste sigue aquí para leerlo o imprimirlo."}
                </p>
            )}
            <Field>
                <FieldLabel htmlFor="quality-form-name">Nombre del registro</FieldLabel>
                <Input id="quality-form-name" value={name} maxLength={200} disabled={!canFinish} onChange={(e) => setName(e.target.value)} onBlur={saveName} />
            </Field>
            <FillSheet root={sheet.content} canvas={sheet.canvas} fill={fill} />

            {dialog === "finish" && summary.data && (
                <QualityFormFinishDialog
                    formId={draft.publicId}
                    name={name.trim() || draft.name}
                    summary={summary.data}
                    onBeforeFinish={() => {
                        discardPending()
                        return save.mutateAsync({ values })
                    }}
                    onClose={() => setDialog(null)}
                    onFinished={onLeave}
                />
            )}
            <ConfirmDialog
                open={dialog === "discard"}
                onOpenChange={(open) => !open && setDialog(null)}
                variant="destructive"
                tag="Formato sin terminar"
                title="¿Descartar esta hoja?"
                description={written ? "Se borra todo lo que escribiste. No se puede deshacer." : "Aún no has escrito nada en ella."}
                confirmLabel="Descartar"
                isPending={discard.isPending}
                onConfirm={handleDiscard}
            />
        </ListPageTemplate>
    )
}
