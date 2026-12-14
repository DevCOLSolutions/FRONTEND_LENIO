"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Skeleton } from "@workspace/ui/components/skeleton"
import {
    useWorkspaceScheduleSettings,
    useUpdateWorkspaceScheduleSettings,
} from "@/hooks/workspace/use-workspace-schedule-settings"
import { CYCLE_LENGTH_LIMITS, type ScheduleMode } from "@/types/schedule-cycles"

/** Tipo de horario y largo de ciclo por defecto para las clases del colegio. */
export function ClassScheduleSettingsCard({ canEdit }: { canEdit: boolean }) {
    const { data: settings, isLoading } = useWorkspaceScheduleSettings()
    const updateMutation = useUpdateWorkspaceScheduleSettings()

    // null = sin cambios del usuario; se muestra lo guardado
    const [modeDraft, setModeDraft] = useState<ScheduleMode | null>(null)
    const [lengthDraft, setLengthDraft] = useState<number | null>(null)

    const mode = modeDraft ?? settings?.defaultScheduleMode ?? "Weekly"
    const cycleLength = lengthDraft ?? settings?.defaultCycleLength ?? CYCLE_LENGTH_LIMITS.min
    const lengthValid = cycleLength >= CYCLE_LENGTH_LIMITS.min && cycleLength <= CYCLE_LENGTH_LIMITS.max
    const dirty = mode !== settings?.defaultScheduleMode || (mode === "Rotating" && cycleLength !== settings?.defaultCycleLength)

    const handleSave = () =>
        updateMutation.mutate(
            mode === "Rotating"
                ? { defaultScheduleMode: mode, defaultCycleLength: cycleLength }
                : { defaultScheduleMode: mode },
            {
                onSuccess: () => {
                    setModeDraft(null)
                    setLengthDraft(null)
                },
            }
        )

    return (
        <div className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-5">
            <div className="space-y-1">
                <h3 className="text-sm font-semibold text-foreground">Horario de las clases</h3>
                <p className="max-w-xl text-xs text-muted-foreground">
                    Cómo se organiza el horario en tu colegio. Es el valor inicial al configurar el horario de cada
                    periodo; cada docente puede cambiarlo en su clase y lo ya configurado no se modifica.
                </p>
            </div>

            {isLoading ? (
                <Skeleton className="h-10 w-80" />
            ) : (
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                    <div className="space-y-2">
                        <Label>Tipo de horario</Label>
                        <SegmentedControl<ScheduleMode>
                            ariaLabel="Tipo de horario"
                            value={mode}
                            onValueChange={setModeDraft}
                            options={[
                                { value: "Weekly", label: "Semanal (lunes a viernes)", disabled: !canEdit },
                                { value: "Rotating", label: "Por días (Día 1, Día 2…)", disabled: !canEdit },
                            ]}
                        />
                    </div>

                    {mode === "Rotating" && (
                        <div className="space-y-2 sm:w-40">
                            <Label>Días del ciclo</Label>
                            <Input
                                type="number"
                                min={CYCLE_LENGTH_LIMITS.min}
                                max={CYCLE_LENGTH_LIMITS.max}
                                value={cycleLength}
                                disabled={!canEdit}
                                onChange={(e) => setLengthDraft(Number(e.target.value))}
                            />
                        </div>
                    )}

                    {canEdit && (
                        <Button
                            type="button"
                            disabled={!dirty || !lengthValid || updateMutation.isPending}
                            onClick={handleSave}
                        >
                            {updateMutation.isPending ? "Guardando…" : "Guardar"}
                        </Button>
                    )}
                </div>
            )}
        </div>
    )
}
