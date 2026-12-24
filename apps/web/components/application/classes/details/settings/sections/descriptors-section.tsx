"use client"

import { useState } from "react"
import { Check, Plus } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Label } from "@workspace/ui/components/label"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { Textarea } from "@workspace/ui/components/textarea"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { usePeriodDescriptors, useSavePeriodDescriptors } from "@/hooks/evaluations/use-period-descriptors"
import { getApiErrorMessage } from "@/lib/api/translator"
import { suggestPeriod, todayLocal } from "@/lib/current-period"
import { notify } from "@/store/alert-store"
import type { ClassGradingSetup, PerformanceDescriptorDto } from "@/types/gradebook"
import { SettingsFooter } from "../settings-footer"

function DescriptorsForm({ classId, setup }: { classId: string; setup: ClassGradingSetup }) {
    const periods = setup.academicPeriods.filter((p) => !!p.id).map((p) => ({ ...p, id: p.id as string }))
    const levels = [...(setup.performanceLevels ?? [])].sort((a, b) => a.minScore - b.minScore)
    const decimals = setup.decimalPlaces ?? 1

    // Se abre en el periodo actual
    const [periodId, setPeriodId] = useState(() => suggestPeriod(periods, todayLocal())?.id ?? periods[0]?.id ?? "")
    const { data: saved, isLoading } = usePeriodDescriptors(classId, periodId || null)
    const save = useSavePeriodDescriptors(classId, periodId)
    // Lo escrito en cada periodo y aún sin guardar
    const [drafts, setDrafts] = useState<Record<string, PerformanceDescriptorDto[]>>({})

    const savedByLevel = levels.map(
        (l) => saved?.find((d) => d.levelName.toLowerCase() === l.name.toLowerCase()) ?? { levelName: l.name, descriptorText: "", recommendations: "" }
    )
    const descriptors = drafts[periodId] ?? savedByLevel
    const change = (levelName: string, patch: Partial<PerformanceDescriptorDto>) =>
        setDrafts((prev) => ({
            ...prev,
            [periodId]: (prev[periodId] ?? savedByLevel).map((d) => (d.levelName.toLowerCase() === levelName.toLowerCase() ? { ...d, ...patch } : d)),
        }))

    const handleSave = async () => {
        try {
            for (const [target, list] of Object.entries(drafts)) {
                await save.mutateAsync({ descriptors: list, periodId: target })
                setDrafts((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== target)))
            }
            notify.success("Guardamos los descriptores", "Ya quedaron en tu clase.")
        } catch (err) {
            notify.error("No pudimos guardar los descriptores", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    return (
        <div className="flex flex-1 flex-col gap-4">
            <SegmentedControl ariaLabel="Periodo" className="w-fit" value={periodId} onValueChange={setPeriodId} options={periods.map((p) => ({ value: p.id, label: p.name }))} />

            <ul className="space-y-4">
                {levels.map((level, index) => {
                    const descriptor = descriptors.find((d) => d.levelName.toLowerCase() === level.name.toLowerCase())
                    const id = `descriptor-${index}`
                    return (
                        <li key={level.name} className="space-y-1.5">
                            <div className="flex items-center gap-2">
                                <span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: level.colorHex }} />
                                <Label htmlFor={id}>{level.name}</Label>
                                <span className="text-xs text-muted-foreground tabular-nums">
                                    {Number(level.minScore).toFixed(decimals).replace(".", ",")} – {Number(level.maxScore).toFixed(decimals).replace(".", ",")}
                                </span>
                                <Popover>
                                    <PopoverTrigger asChild>
                                        <Button type="button" variant="ghost" size="sm" disabled={isLoading} className="ml-auto h-7 gap-1.5 px-2 text-xs font-normal text-muted-foreground">
                                            {descriptor?.recommendations?.trim() ? <Check className="size-3.5 text-primary" /> : <Plus className="size-3.5" />}
                                            Recomendación
                                        </Button>
                                    </PopoverTrigger>
                                    <PopoverContent align="end" className="w-80 space-y-2 p-3">
                                        <Label htmlFor={`${id}-rec`} className="text-xs text-muted-foreground">
                                            Para mejorar (opcional)
                                        </Label>
                                        <Textarea
                                            id={`${id}-rec`}
                                            value={descriptor?.recommendations ?? ""}
                                            onChange={(e) => change(level.name, { recommendations: e.target.value })}
                                            placeholder="Acciones de refuerzo sugeridas"
                                            className="min-h-24 resize-none text-sm"
                                        />
                                    </PopoverContent>
                                </Popover>
                            </div>
                            <Textarea
                                id={id}
                                value={isLoading ? "" : (descriptor?.descriptorText ?? "")}
                                disabled={isLoading}
                                onChange={(e) => change(level.name, { descriptorText: e.target.value })}
                                placeholder={isLoading ? "Cargando…" : "Qué logra el estudiante en este nivel"}
                                className="min-h-16 resize-y text-sm"
                            />
                        </li>
                    )
                })}
            </ul>

            <SettingsFooter>
                <Button type="button" onClick={handleSave} disabled={save.isPending || Object.keys(drafts).length === 0}>
                    {save.isPending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </SettingsFooter>
        </div>
    )
}

export function DescriptorsSection({ classId }: { classId: string }) {
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    if (isLoading || !setup) {
        return <LenioLoader inline area="classSettings" minHeight="12rem" />
    }
    const empty = !setup.academicPeriods.some((p) => !!p.id)
        ? "Esta clase aún no tiene periodos."
        : !setup.performanceLevels?.length
          ? "Esta clase no tiene niveles de desempeño."
          : null
    if (empty) {
        return <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">{empty}</p>
    }
    return <DescriptorsForm classId={classId} setup={setup} />
}
