"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { PeriodDescriptorsDialog } from "../../evaluations/dialogs/period-descriptors-dialog"

export function DescriptorsSection({ classId }: { classId: string }) {
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    const [period, setPeriod] = useState<{ id: string; name: string } | null>(null)

    if (isLoading || !setup) {
        return <LenioLoader inline area="classSettings" minHeight="10rem" />
    }

    const periods = setup.academicPeriods.filter((p) => !!p.id)

    if (periods.length === 0) {
        return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">Esta clase aún no tiene periodos.</p>
    }

    return (
        <>
            <ul className="divide-y divide-border rounded-lg border border-border">
                {periods.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                        <span className="text-sm font-medium text-foreground">{p.name}</span>
                        <Button type="button" variant="outline" size="sm" onClick={() => setPeriod({ id: p.id as string, name: p.name })}>
                            Editar descriptores
                        </Button>
                    </li>
                ))}
            </ul>

            <PeriodDescriptorsDialog
                open={period !== null}
                onOpenChange={(open) => !open && setPeriod(null)}
                classId={classId}
                periodId={period?.id}
                periodName={period?.name}
                performanceLevels={setup.performanceLevels}
            />
        </>
    )
}
