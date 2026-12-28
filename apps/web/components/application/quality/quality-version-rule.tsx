"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Switch } from "@workspace/ui/components/switch"
import { useQualityVersionRule, useSaveQualityVersionRule } from "@/hooks/quality/use-quality-version-rule"
import { getApiErrorMessage } from "@/lib/api/translator"
import { CHANGE_KIND_LABEL, LEVEL_OPTIONS, ruleProblem } from "@/lib/quality-versions"
import type { QualityChangeRule, QualityVersionRule } from "@/types/quality"

/** La regla de versiones del colegio. La cambia la administración del espacio; quien administra la calidad la consulta. */
export function QualityVersionRuleSettings({ canEdit }: { canEdit: boolean }) {
    const rule = useQualityVersionRule()
    if (rule.isError) return <ErrorState description={getApiErrorMessage(rule.error)} onRetry={() => rule.refetch()} />
    if (!rule.data) return <Skeleton className="h-64 w-full rounded-lg" />
    return <RuleForm key={rule.dataUpdatedAt} saved={rule.data} canEdit={canEdit} />
}

function RuleForm({ saved, canEdit }: { saved: QualityVersionRule; canEdit: boolean }) {
    const [rule, setRule] = useState(saved)
    const save = useSaveQualityVersionRule()
    const isDirty = JSON.stringify(rule) !== JSON.stringify(saved)
    const setChange = (kind: QualityChangeRule["kind"], data: Partial<QualityChangeRule>) =>
        setRule({ ...rule, changes: rule.changes.map((c) => (c.kind === kind ? { ...c, ...data } : c)) })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        const problem = ruleProblem(rule)
        if (problem) {
            sileo.error({ title: problem })
            return
        }
        try {
            await save.mutateAsync(rule)
            sileo.success({ title: "Guardamos la regla de versiones", description: "Vale para las versiones que vengan." })
        } catch (err) {
            sileo.error({ title: "No pudimos guardar la regla", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            <fieldset disabled={!canEdit} className="space-y-5">
                <Field className="max-w-xs">
                    <FieldLabel htmlFor="quality-levels">Cómo se escribe una versión</FieldLabel>
                    <Select value={String(rule.levels)} disabled={!canEdit} onValueChange={(v) => setRule({ ...rule, levels: Number(v) })}>
                        <SelectTrigger id="quality-levels">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {LEVEL_OPTIONS.map((o) => (
                                <SelectItem key={o.value} value={o.value}>
                                    {o.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>

                <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                    <li className="grid items-center gap-3 px-4 py-3 sm:grid-cols-[9rem_minmax(0,1fr)_11rem]">
                        <span className="text-sm font-medium text-foreground">Primera versión</span>
                        <span className="text-sm text-muted-foreground">Un documento que llega a Quality</span>
                        <ApprovalSelect label="Primera versión" value={rule.newNeedsApproval} disabled={!canEdit} onChange={(newNeedsApproval) => setRule({ ...rule, newNeedsApproval })} />
                    </li>
                    {rule.changes.slice(0, rule.levels).map((change) => (
                        <li key={change.kind} className="grid items-center gap-3 px-4 py-3 sm:grid-cols-[9rem_minmax(0,1fr)_11rem]">
                            <span className="text-sm font-medium text-foreground">{CHANGE_KIND_LABEL[change.kind]}</span>
                            <Input
                                aria-label={`Qué significa: ${CHANGE_KIND_LABEL[change.kind]}`}
                                value={change.meaning}
                                maxLength={120}
                                onChange={(e) => setChange(change.kind, { meaning: e.target.value })}
                            />
                            <ApprovalSelect
                                label={CHANGE_KIND_LABEL[change.kind]}
                                value={change.needsApproval}
                                disabled={!canEdit}
                                onChange={(needsApproval) => setChange(change.kind, { needsApproval })}
                            />
                        </li>
                    ))}
                </ul>
                <Field orientation="horizontal">
                    <Switch
                        id="quality-reviews-first"
                        checked={rule.qualityReviewsFirst}
                        disabled={!canEdit}
                        onCheckedChange={(qualityReviewsFirst) => setRule({ ...rule, qualityReviewsFirst })}
                    />
                    <div className="space-y-1">
                        <FieldLabel htmlFor="quality-reviews-first">Calidad revisa antes de aprobar</FieldLabel>
                        <FieldDescription className="text-xs">
                            Aplica donde el proceso tiene su propio aprobador. Lo que envía un responsable siempre pasa por aprobación.
                        </FieldDescription>
                    </div>
                </Field>
            </fieldset>
            {canEdit ? (
                <Button type="submit" disabled={!isDirty || save.isPending}>
                    {save.isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar
                </Button>
            ) : (
                <p className="text-xs text-muted-foreground">La cambian el propietario y los administradores del espacio.</p>
            )}
        </form>
    )
}

function ApprovalSelect({ label, value, disabled, onChange }: { label: string; value: boolean; disabled: boolean; onChange: (value: boolean) => void }) {
    return (
        <Select value={value ? "approval" : "direct"} disabled={disabled} onValueChange={(v) => onChange(v === "approval")}>
            <SelectTrigger aria-label={`${label}: si necesita aprobación`} className="w-full">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="approval">Con aprobación</SelectItem>
                <SelectItem value="direct">Directo</SelectItem>
            </SelectContent>
        </Select>
    )
}
