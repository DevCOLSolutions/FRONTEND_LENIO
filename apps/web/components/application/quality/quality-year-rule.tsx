"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualityYearRule, useSaveQualityYearRule } from "@/hooks/quality/use-quality-year-rule"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { QualityYearGrouping } from "@/types/quality"
import { QualityYearChoice } from "./quality-year-choice"

/** El año de los registros, una sola vez para todo el colegio. */
export function QualityYearRuleSettings({ canEdit }: { canEdit: boolean }) {
    const rule = useQualityYearRule()
    if (rule.isError) return <ErrorState description={getApiErrorMessage(rule.error)} onRetry={() => rule.refetch()} />
    if (!rule.data) return <Skeleton className="h-40 w-full rounded-lg" />
    return <RuleForm key={rule.dataUpdatedAt} saved={rule.data.yearGrouping} canEdit={canEdit} />
}

function RuleForm({ saved, canEdit }: { saved: QualityYearGrouping | null; canEdit: boolean }) {
    const [grouping, setGrouping] = useState(saved)
    const save = useSaveQualityYearRule()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await save.mutateAsync(grouping)
            sileo.success({ title: "Guardamos el año de los registros" })
        } catch (err) {
            sileo.error({ title: "No pudimos guardarlo", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset disabled={!canEdit}>
                <QualityYearChoice value={grouping} onChange={setGrouping} />
            </fieldset>
            {canEdit && (
                <Button type="submit" disabled={grouping === saved || save.isPending}>
                    {save.isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar
                </Button>
            )}
        </form>
    )
}
