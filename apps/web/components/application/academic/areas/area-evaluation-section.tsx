"use client"

import { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { GradingStructureWizard } from "@/components/application/classes/details/evaluations/dialogs/grading-structure-wizard/grading-structure-wizard"
import { StructureTree } from "@/components/application/classes/details/evaluations/dialogs/grading-structure-wizard/structure-tree"
import type { DraftNode } from "@/components/application/classes/details/evaluations/dialogs/grading-structure-wizard/structure-utils"
import { useRemoveAreaEvaluation, useSetAreaEvaluation } from "@/hooks/academic/use-area-evaluations"
import { appliedText, toCriteria, toStructure } from "@/lib/academic/area-evaluation"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { AreaEvaluation } from "@/types/area-evaluation"

/** Cómo evalúa el área en un año. Se define con el mismo asistente que usan las clases. */
export function AreaEvaluationSection({ evaluation, year }: { evaluation: AreaEvaluation; year: { id: string; name: string } }) {
    const [isWizardOpen, setIsWizardOpen] = useState(false)
    const [canAdjust, setCanAdjust] = useState(evaluation.teachersCanAdjust)
    const save = useSetAreaEvaluation()
    const remove = useRemoveAreaEvaluation()
    const structure = toStructure(evaluation.criteria)
    const hasDecided = structure.length > 0

    const openWizard = () => {
        setCanAdjust(evaluation.teachersCanAdjust)
        setIsWizardOpen(true)
    }

    const handleSave = (axes: DraftNode[]) =>
        save.mutate(
            { areaId: evaluation.areaId, academicYearId: year.id, teachersCanAdjust: canAdjust, criteria: toCriteria(axes) },
            {
                onSuccess: (result) => {
                    sileo.success({ title: `Guardamos cómo evalúa ${evaluation.areaName}`, description: appliedText(result) })
                    setIsWizardOpen(false)
                },
                onError: (err) => sileo.error({ title: "No pudimos guardar la evaluación", description: getApiErrorMessage(err) }),
            }
        )

    const handleRemove = () =>
        remove.mutate(
            { areaId: evaluation.areaId, academicYearId: year.id },
            {
                onSuccess: () => sileo.success({ title: "Ahora decide cada docente", description: "Conservamos las actividades y las notas que ya había." }),
                onError: (err) => sileo.error({ title: "No pudimos hacer el cambio", description: getApiErrorMessage(err) }),
            }
        )

    return (
        <section className="space-y-2">
            <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-medium">Cómo evalúa en {year.name}</h3>
                {evaluation.canDecide && (
                    <Button variant="outline" size="sm" onClick={openWizard}>
                        {hasDecided ? "Cambiar" : "Definir"}
                    </Button>
                )}
            </div>
            {hasDecided ? (
                <>
                    <div className="rounded-lg border border-border px-3">
                        <StructureTree axes={structure} />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        {evaluation.teachersCanAdjust ? "Los docentes pueden ajustarla en sus clases." : "Los docentes crean sus actividades, pero no cambian estos porcentajes."}
                    </p>
                    {evaluation.canDecide && (
                        <Button variant="ghost" size="sm" className="-ml-2 text-muted-foreground" disabled={remove.isPending} onClick={handleRemove}>
                            Dejar que decida cada docente
                        </Button>
                    )}
                </>
            ) : (
                <p className="text-sm text-muted-foreground">Aún no lo define: cada docente arma su planilla.</p>
            )}

            <GradingStructureWizard
                open={isWizardOpen}
                onOpenChange={(open) => !save.isPending && setIsWizardOpen(open)}
                area={{
                    axes: structure,
                    subtitle: `${evaluation.areaName} · Año lectivo ${year.name}`,
                    isSaving: save.isPending,
                    onSave: handleSave,
                    options: (
                        <div className="flex items-start justify-between gap-4 border-t border-border pt-4">
                            <div className="space-y-0.5">
                                <Label htmlFor="teachers-can-adjust">Los docentes pueden ajustarla</Label>
                                <p className="text-xs text-muted-foreground">Apagado, cada docente crea sus actividades, pero no cambia los ejes ni los porcentajes.</p>
                            </div>
                            <Switch id="teachers-can-adjust" checked={canAdjust} onCheckedChange={setCanAdjust} />
                        </div>
                    ),
                }}
            />
        </section>
    )
}
