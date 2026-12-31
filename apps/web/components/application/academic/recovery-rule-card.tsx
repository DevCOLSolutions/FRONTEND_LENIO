"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { QualityChoice, type QualityChoiceOption } from "@/components/application/quality/quality-choice"
import { useRecoveryRule, useSaveRecoveryRule } from "@/hooks/evaluations/use-period-recovery"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { RecoveryRule } from "@/types/period-recovery"

const OPTIONS: QualityChoiceOption<RecoveryRule>[] = [
    {
        value: "UpToPassing",
        title: "Máximo la nota mínima para aprobar",
        description: "Perdió con 2.0 y sacó 4.5 en la recuperación: queda en 3.0.",
    },
    {
        value: "RecoveryScore",
        title: "La nota que sacó en la recuperación",
        description: "Perdió con 2.0 y sacó 4.5 en la recuperación: queda en 4.5.",
    },
]

/** La regla de las recuperaciones, una sola vez para todo el colegio. */
export function RecoveryRuleCard() {
    const rule = useRecoveryRule()
    return (
        <section className="space-y-4 rounded-lg border border-border bg-card p-6">
            <div>
                <h3 className="text-sm font-semibold text-foreground">Recuperaciones</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">
                    Vale para todas las clases del colegio. La recuperación nunca baja la nota, y la original queda guardada.
                </p>
            </div>
            {rule.isError ? (
                <ErrorState description={getApiErrorMessage(rule.error)} onRetry={() => rule.refetch()} />
            ) : rule.data ? (
                <RuleForm key={rule.data.rule} saved={rule.data.rule} />
            ) : (
                <Skeleton className="h-32 w-full rounded-lg" />
            )}
        </section>
    )
}

function RuleForm({ saved }: { saved: RecoveryRule }) {
    const [rule, setRule] = useState(saved)
    const save = useSaveRecoveryRule()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await save.mutateAsync(rule)
            sileo.success({ title: "Guardamos la regla de recuperaciones" })
        } catch (err) {
            sileo.error({ title: "No pudimos guardarla", description: getApiErrorMessage(err) })
        }
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <QualityChoice label="¿Con qué nota queda quien recupera un periodo?" value={rule} options={OPTIONS} onChange={setRule} />
            <p className="text-xs text-muted-foreground">Si la cambias, vale para las recuperaciones que se registren desde ese momento.</p>
            <Button type="submit" disabled={rule === saved || save.isPending}>
                {save.isPending && <Loader2 className="size-4 animate-spin" />}
                Guardar
            </Button>
        </form>
    )
}
