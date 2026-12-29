"use client"

import { useState } from "react"
import { Loader2, Plus } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { useRemoveAreaEvaluation, useSetAreaEvaluation } from "@/hooks/academic/use-area-evaluations"
import { appliedText, draftIssue, newCriterion, newRow, toCriteria, toDraft } from "@/lib/academic/area-evaluation"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { AreaEvaluation } from "@/types/area-evaluation"
import { AreaLeaderSelect } from "./area-leader-select"
import { WeightRows } from "./weight-rows"

interface AreaEvaluationDialogProps {
    area: AreaEvaluation
    year: { id: string; name: string }
    onClose: () => void
}

/** El área decide sus ejes y porcentajes, y quedan en la planilla de sus clases. */
export function AreaEvaluationDialog({ area, year, onClose }: AreaEvaluationDialogProps) {
    const isAdmin = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    const [criteria, setCriteria] = useState(() => toDraft(area.criteria))
    const [canAdjust, setCanAdjust] = useState(area.teachersCanAdjust)
    const save = useSetAreaEvaluation()
    const remove = useRemoveAreaEvaluation()
    const issue = draftIssue(criteria)
    const isBusy = save.isPending || remove.isPending

    const handleSave = () =>
        save.mutate(
            { areaId: area.areaId, academicYearId: year.id, teachersCanAdjust: canAdjust, criteria: toCriteria(criteria) },
            {
                onSuccess: (result) => {
                    sileo.success({ title: `Guardamos cómo evalúa ${area.areaName}`, description: appliedText(result) })
                    onClose()
                },
                onError: (err) => sileo.error({ title: "No pudimos guardar la evaluación", description: getApiErrorMessage(err) }),
            }
        )

    const handleRemove = () =>
        remove.mutate(
            { areaId: area.areaId, academicYearId: year.id },
            {
                onSuccess: () => {
                    sileo.success({ title: "Ahora decide cada docente", description: "Conservamos las actividades y las notas que ya había." })
                    onClose()
                },
                onError: (err) => sileo.error({ title: "No pudimos hacer el cambio", description: getApiErrorMessage(err) }),
            }
        )

    return (
        <Dialog open onOpenChange={(open) => !open && !isBusy && onClose()}>
            <DialogContent className="flex max-h-[90dvh] flex-col sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Cómo evalúa {area.areaName}</DialogTitle>
                    <DialogDescription>
                        Año lectivo {year.name}. {area.classes === 1 ? "La usará 1 clase" : `La usarán ${area.classes} clases`} en todos sus periodos.
                    </DialogDescription>
                </DialogHeader>

                <div className="-mx-1 min-h-0 flex-1 space-y-5 overflow-y-auto px-1 py-1">
                    {isAdmin && <AreaLeaderSelect areaId={area.areaId} leaderUserId={area.leaderUserId} />}

                    <div className="space-y-2">
                        <Label>Ejes de evaluación</Label>
                        <WeightRows
                            rows={criteria}
                            onChange={setCriteria}
                            newRow={newCriterion}
                            addLabel="Otro eje"
                            noun="eje"
                            placeholder="Saber, Escuchar, Laboratorio…"
                            renderBelow={(row, update) =>
                                row.instruments.length === 0 ? (
                                    <Button type="button" variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => update({ instruments: [newRow("", "100")] })}>
                                        <Plus className="size-3.5" />
                                        Definir instrumentos (opcional)
                                    </Button>
                                ) : (
                                    <div className="ml-3 border-l border-border pl-3">
                                        <WeightRows
                                            rows={row.instruments}
                                            onChange={(instruments) => update({ instruments })}
                                            newRow={() => newRow()}
                                            addLabel="Otro instrumento"
                                            noun="instrumento"
                                            placeholder="Quices, Talleres, Exposición…"
                                        />
                                    </div>
                                )
                            }
                        />
                    </div>

                    <div className="flex items-start justify-between gap-4 rounded-lg border border-border p-3">
                        <div className="space-y-0.5">
                            <Label htmlFor="teachers-can-adjust">Los docentes pueden ajustarla</Label>
                            <p className="text-xs text-muted-foreground">Apagado, cada docente crea sus actividades, pero no cambia los ejes ni los porcentajes.</p>
                        </div>
                        <Switch id="teachers-can-adjust" checked={canAdjust} onCheckedChange={setCanAdjust} />
                    </div>

                    {area.criteria.length > 0 && (
                        <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" disabled={isBusy} onClick={handleRemove}>
                            Dejar que decida cada docente
                        </Button>
                    )}
                </div>

                {issue && <p className="text-xs text-destructive">{issue}</p>}
                <DialogFooter>
                    <Button variant="outline" disabled={isBusy} onClick={onClose}>
                        Cancelar
                    </Button>
                    <Button disabled={isBusy || issue !== null} onClick={handleSave}>
                        {save.isPending && <Loader2 className="size-4 animate-spin" />}
                        Guardar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
