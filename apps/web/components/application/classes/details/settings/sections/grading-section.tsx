"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import type { ClassGradingSetup, PerformanceDescriptorDto, PerformanceLevelDto } from "@/types/gradebook"
import { ApiError, getApiErrorMessage } from "@/lib/api"
import { useApplyGradingTemplate, useGradingTemplates, useSaveTemplateFromClass } from "@/hooks/evaluations/use-grading-templates"
import { findSameScale, scaleOrigin, type ScaleOrigin } from "@/lib/class-scale"
import { ClassScaleHeader } from "./class-scale-header"
import { ChangeScaleDialog } from "../dialogs/change-scale-dialog"
import { SaveScaleDialog } from "../dialogs/save-scale-dialog"
import { buildGradingSetupRequest } from "../grading-setup-request"
import { notify } from "@/store/alert-store"
import { SettingsFooter } from "../settings-footer"
import { usePeriodDescriptors, useSavePeriodDescriptors } from "@/hooks/evaluations/use-period-descriptors"
import { suggestPeriod, todayLocal } from "@/lib/current-period"
import { LevelsEditor, type EditableLevel } from "./levels-editor"

const DECIMAL_OPTIONS = [0, 1, 2]
const ROUNDING_OPTIONS = [
    { value: "standard", label: "Redondeo matemático" },
    { value: "truncate", label: "Truncar sin redondear" },
    { value: "ceiling", label: "Siempre hacia arriba" },
]

export type GradingView = "scale" | "levels"

interface GradingFormProps {
    classId: string
    setup: ClassGradingSetup
    view: GradingView
    periods: { id: string; name: string }[]
    periodId: string
    onPeriodChange: (periodId: string) => void
}

function GradingForm({ classId, setup, view, periods, periodId, onPeriodChange }: GradingFormProps) {
    const updateSetup = useUpdateClassGradingSetup(classId)

    const [decimals, setDecimals] = useState(setup.decimalPlaces ?? 1)
    const [minGrade, setMinGrade] = useState(Number(setup.minGrade).toFixed(setup.decimalPlaces ?? 1))
    const [maxGrade, setMaxGrade] = useState(Number(setup.maxGrade).toFixed(setup.decimalPlaces ?? 1))
    const [passingGrade, setPassingGrade] = useState(Number(setup.passingGrade).toFixed(setup.decimalPlaces ?? 1))
    const [rounding, setRounding] = useState(setup.roundingMethod || "standard")
    const [levels, setLevels] = useState<EditableLevel[]>(() =>
        (setup.performanceLevels ?? []).map((l) => ({
            name: l.name,
            shortCode: l.shortCode,
            isPassing: Boolean(l.isPassing),
            colorHex: l.colorHex,
            description: l.description,
            minScore: Number(l.minScore).toFixed(setup.decimalPlaces ?? 1),
            maxScore: Number(l.maxScore).toFixed(setup.decimalPlaces ?? 1),
        }))
    )
    const [changeOpen, setChangeOpen] = useState(false)
    const [saveOpen, setSaveOpen] = useState(false)
    const { data: templates = [], isLoading: templatesLoading } = useGradingTemplates()
    // Si la escala es igual a una plantilla guardada se dice, aunque la clase no haya quedado enlazada a ella
    const linked = scaleOrigin(setup)
    const same = linked.kind === "from" && !linked.modified ? undefined : findSameScale(setup, templates)
    const origin: ScaleOrigin = same ? { kind: "saved", name: same.name } : linked
    const applyTemplate = useApplyGradingTemplate(classId)
    const saveTemplate = useSaveTemplateFromClass(classId)

    // Descriptores: lo guardado del periodo elegido y lo que se ha escrito en cada periodo sin guardar
    const { data: saved, isLoading: loadingDescriptors } = usePeriodDescriptors(classId, periodId || null)
    const saveDescriptors = useSavePeriodDescriptors(classId, periodId)
    const [drafts, setDrafts] = useState<Record<string, PerformanceDescriptorDto[]>>({})
    const savedByLevel = levels.map(
        (l) => saved?.find((d) => d.levelName.toLowerCase() === l.name.toLowerCase()) ?? { levelName: l.name, descriptorText: "", recommendations: "" }
    )
    const descriptors = drafts[periodId] ?? savedByLevel
    const changeDescriptor = (levelName: string, patch: Partial<PerformanceDescriptorDto>) =>
        setDrafts((prev) => ({
            ...prev,
            [periodId]: (prev[periodId] ?? savedByLevel).map((d) => (d.levelName.toLowerCase() === levelName.toLowerCase() ? { ...d, ...patch } : d)),
        }))

    const snapshot = JSON.stringify([minGrade, maxGrade, passingGrade, decimals, rounding, levels])
    const [initialSnapshot] = useState(snapshot)
    const scaleChanged = snapshot !== initialSnapshot
    const hasDrafts = Object.keys(drafts).length > 0
    const isSaving = updateSetup.isPending || saveDescriptors.isPending

    const step = decimals === 0 ? "1" : decimals === 1 ? "0.1" : "0.01"

    const handleDecimalsChange = (value: string) => {
        const dec = Number(value)
        const fmt = (v: string) => (isNaN(Number(v)) ? v : Number(v).toFixed(dec))
        setDecimals(dec)
        setMinGrade(fmt(minGrade))
        setMaxGrade(fmt(maxGrade))
        setPassingGrade(fmt(passingGrade))
        setLevels((prev) => prev.map((l) => ({ ...l, minScore: fmt(l.minScore), maxScore: fmt(l.maxScore) })))
    }

    const updateLevel = (index: number, patch: Partial<Pick<EditableLevel, "minScore" | "maxScore">>) =>
        setLevels((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)))

    const handleSave = async () => {
        const min = Number(minGrade)
        const max = Number(maxGrade)
        const pass = Number(passingGrade)
        if ([min, max, pass].some(isNaN)) {
            notify.error("Valores inválidos", "Revisa los números de la escala.")
            return
        }
        if (min >= max) {
            notify.error("Escala inválida", "La nota mínima debe ser menor a la máxima.")
            return
        }
        if (pass < min || pass > max) {
            notify.error("Nota aprobatoria inválida", "La nota aprobatoria debe estar dentro de la escala.")
            return
        }
        const performanceLevels: PerformanceLevelDto[] = levels.map((l) => ({
            name: l.name,
            shortCode: l.shortCode,
            isPassing: l.isPassing,
            colorHex: l.colorHex,
            description: l.description,
            minScore: Number(Number(l.minScore).toFixed(decimals)),
            maxScore: Number(Number(l.maxScore).toFixed(decimals)),
        }))
        try {
            // Primero los descriptores: al guardar la escala el formulario se vuelve a montar
            for (const [target, list] of Object.entries(drafts)) {
                await saveDescriptors.mutateAsync({ descriptors: list, periodId: target })
                setDrafts((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => key !== target)))
            }
            if (scaleChanged) await updateSetup.mutateAsync(
                buildGradingSetupRequest(setup, {
                    minGrade: min,
                    maxGrade: max,
                    passingGrade: pass,
                    decimalPlaces: decimals,
                    roundingMethod: rounding,
                    performanceLevels,
                })
            )
            notify.success("Guardamos los cambios", "Actualizamos la valoración de esta clase.")
        } catch (err) {
            notify.error("No pudimos guardar", getApiErrorMessage(err, "Intenta nuevamente."))
        }
    }

    const handleChangeScale = async (templateId: string) => {
        try {
            await applyTemplate.mutateAsync({ templateId })
            notify.success("Cambiamos la escala de valoración", "La clase ya usa la escala y los niveles que elegiste.")
            setChangeOpen(false)
        } catch (err) {
            notify.error("No pudimos cambiar la escala", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    const handleSaveScale = async (values: { name: string; description: string | null }): Promise<string | void> => {
        try {
            await saveTemplate.mutateAsync({ name: values.name, description: values.description ?? undefined })
            notify.success("Guardamos la escala de valoración", `Ya puedes usar ${values.name} en tus otras clases.`)
            setSaveOpen(false)
        } catch (err) {
            if (err instanceof ApiError && err.code === "GradingTemplate.DuplicateName") return getApiErrorMessage(err)
            notify.error("No pudimos guardar la escala", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    return (
        <div className="flex flex-1 flex-col gap-6">
            {view === "scale" && (
            <section className="space-y-4">
                <ClassScaleHeader origin={origin} onChange={() => setChangeOpen(true)} onSave={() => setSaveOpen(true)} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    {[
                        { id: "min-grade", label: "Nota mínima", value: minGrade, set: setMinGrade },
                        { id: "max-grade", label: "Nota máxima", value: maxGrade, set: setMaxGrade },
                        { id: "passing-grade", label: "Nota aprobatoria", value: passingGrade, set: setPassingGrade },
                    ].map((f) => (
                        <div key={f.id} className="space-y-2">
                            <Label htmlFor={f.id}>{f.label}</Label>
                            <Input
                                id={f.id}
                                type="number"
                                step={step}
                                value={f.value}
                                onChange={(e) => f.set(e.target.value)}
                                onBlur={() => {
                                    const n = Number(f.value)
                                    if (!isNaN(n)) f.set(n.toFixed(decimals))
                                }}
                            />
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="decimals">Decimales</Label>
                        <Select value={String(decimals)} onValueChange={handleDecimalsChange}>
                            <SelectTrigger id="decimals" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {DECIMAL_OPTIONS.map((d) => (
                                    <SelectItem key={d} value={String(d)}>
                                        {d === 0 ? "Sin decimales" : `${d} ${d === 1 ? "decimal" : "decimales"}`}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="rounding">Redondeo</Label>
                        <Select value={rounding} onValueChange={setRounding}>
                            <SelectTrigger id="rounding" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {ROUNDING_OPTIONS.map((o) => (
                                    <SelectItem key={o.value} value={o.value}>
                                        {o.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </section>
            )}

            {view === "levels" && (
                <LevelsEditor
                    levels={levels}
                    step={step}
                    decimals={decimals}
                    onRangeChange={updateLevel}
                    periods={periods}
                    periodId={periodId}
                    onPeriodChange={onPeriodChange}
                    descriptors={loadingDescriptors ? [] : descriptors}
                    loading={loadingDescriptors}
                    onDescriptorChange={changeDescriptor}
                />
            )}

            <SettingsFooter>
                <Button type="button" onClick={handleSave} disabled={isSaving || (!scaleChanged && !hasDrafts)}>
                    {isSaving ? "Guardando…" : "Guardar cambios"}
                </Button>
            </SettingsFooter>

            <ChangeScaleDialog
                open={changeOpen}
                onOpenChange={setChangeOpen}
                templates={templates}
                isLoading={templatesLoading}
                currentId={setup.sourceTemplate?.id ?? null}
                pending={applyTemplate.isPending}
                onConfirm={handleChangeScale}
            />
            <SaveScaleDialog
                summary={{
                    minGrade: Number(setup.minGrade),
                    maxGrade: Number(setup.maxGrade),
                    passingGrade: Number(setup.passingGrade),
                    decimals: setup.decimalPlaces ?? 1,
                    levels: [...(setup.performanceLevels ?? [])]
                        .sort((a, b) => a.minScore - b.minScore)
                        .map((l) => ({ name: l.name, from: l.minScore, to: l.maxScore, colorHex: l.colorHex })),
                }}
                open={saveOpen} onOpenChange={setSaveOpen} pending={saveTemplate.isPending} onSubmit={handleSaveScale} />
        </div>
    )
}

export function GradingSection({ classId, view }: { classId: string; view: GradingView }) {
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    // El periodo elegido vive aquí para no perderse cuando el formulario se vuelve a montar al guardar
    const [chosenPeriod, setChosenPeriod] = useState("")
    if (isLoading || !setup) {
        return <LenioLoader inline area="classSettings" minHeight="12rem" />
    }
    // Si la escala cambia en el servidor (por ejemplo al elegir otra), se vuelve a montar el formulario con los valores nuevos.
    // La llave depende de los valores y no de la hora de la consulta, para no borrar lo que se está editando al refrescar.
    const signature = JSON.stringify([setup.minGrade, setup.maxGrade, setup.passingGrade, setup.decimalPlaces, setup.roundingMethod, setup.performanceLevels, setup.sourceTemplate?.id])
    const periods = setup.academicPeriods.filter((p) => !!p.id).map((p) => ({ ...p, id: p.id as string }))
    const periodId = chosenPeriod || (suggestPeriod(periods, todayLocal())?.id ?? periods[0]?.id ?? "")
    return <GradingForm key={signature} classId={classId} setup={setup} view={view} periods={periods} periodId={periodId} onPeriodChange={setChosenPeriod} />
}
