"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import type { ClassGradingSetup, PerformanceLevelDto } from "@/types/gradebook"
import { ApiError, getApiErrorMessage } from "@/lib/api"
import { useApplyGradingTemplate, useGradingTemplates, useSaveTemplateFromClass } from "@/hooks/evaluations/use-grading-templates"
import { scaleOrigin } from "@/lib/class-scale"
import { ClassScaleHeader } from "./class-scale-header"
import { ChangeScaleDialog } from "../dialogs/change-scale-dialog"
import { SaveScaleDialog } from "../dialogs/save-scale-dialog"
import { buildGradingSetupRequest } from "../grading-setup-request"
import { PeriodDescriptorsDialog } from "../../evaluations/dialogs/period-descriptors-dialog"

interface EditableLevel {
    name: string
    shortCode?: string
    isPassing: boolean
    colorHex: string
    description?: string
    minScore: string
    maxScore: string
}

const DECIMAL_OPTIONS = [0, 1, 2]
const ROUNDING_OPTIONS = [
    { value: "standard", label: "Redondeo matemático" },
    { value: "truncate", label: "Truncar sin redondear" },
    { value: "ceiling", label: "Siempre hacia arriba" },
]

function GradingForm({ classId, setup }: { classId: string; setup: ClassGradingSetup }) {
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
    const [descriptorsPeriod, setDescriptorsPeriod] = useState<{ id: string; name: string } | null>(null)
    const [changeOpen, setChangeOpen] = useState(false)
    const [saveOpen, setSaveOpen] = useState(false)
    const { data: templates = [], isLoading: templatesLoading } = useGradingTemplates()
    const applyTemplate = useApplyGradingTemplate(classId)
    const saveTemplate = useSaveTemplateFromClass(classId)
    const origin = scaleOrigin(setup)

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
            sileo.error({ title: "Valores inválidos", description: "Revisa los valores numéricos de la escala." })
            return
        }
        if (min >= max) {
            sileo.error({ title: "Escala inválida", description: "La nota mínima debe ser menor a la máxima." })
            return
        }
        if (pass < min || pass > max) {
            sileo.error({ title: "Nota aprobatoria inválida", description: "La nota aprobatoria debe estar dentro de la escala." })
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
            await updateSetup.mutateAsync(
                buildGradingSetupRequest(setup, {
                    minGrade: min,
                    maxGrade: max,
                    passingGrade: pass,
                    decimalPlaces: decimals,
                    roundingMethod: rounding,
                    performanceLevels,
                })
            )
            sileo.success({ title: "Guardamos los cambios", description: "Actualizamos la escala y los niveles de desempeño de esta clase." })
        } catch (err) {
            sileo.error({ title: "No pudimos guardar", description: getApiErrorMessage(err, "Intenta nuevamente.") })
        }
    }

    const periods = setup.academicPeriods.filter((p) => !!p.id)

    const handleChangeScale = async (templateId: string) => {
        try {
            await applyTemplate.mutateAsync({ templateId })
            sileo.success({ title: "Cambiamos la escala de valoración", description: "La clase ya usa la escala y los niveles que elegiste." })
            setChangeOpen(false)
        } catch (err) {
            sileo.error({ title: "No pudimos cambiar la escala", description: getApiErrorMessage(err, "Intenta de nuevo.") })
        }
    }

    const handleSaveScale = async (values: { name: string; description: string | null }): Promise<string | void> => {
        try {
            await saveTemplate.mutateAsync({ name: values.name, description: values.description ?? undefined })
            sileo.success({ title: "Guardamos la escala de valoración", description: `Ya puedes usar «${values.name}» en tus otras clases.` })
            setSaveOpen(false)
        } catch (err) {
            if (err instanceof ApiError && err.code === "GradingTemplate.DuplicateName") return getApiErrorMessage(err)
            sileo.error({ title: "No pudimos guardar la escala", description: getApiErrorMessage(err, "Intenta de nuevo.") })
        }
    }

    return (
        <div className="space-y-10">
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

            <section className="space-y-4">
                <div className="space-y-1">
                    <h3 className="text-sm font-medium text-foreground">Niveles de desempeño de esta clase</h3>
                    <p className="text-xs text-muted-foreground">Rango de notas que corresponde a cada nivel.</p>
                </div>
                {levels.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        Esta clase no tiene niveles de desempeño configurados.
                    </p>
                ) : (
                    <ul className="divide-y divide-border rounded-lg border border-border">
                        {levels.map((l, i) => (
                            <li key={l.shortCode || l.name} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                                <div className="flex items-center gap-2">
                                    <span className="size-2.5 rounded-full" style={{ backgroundColor: l.colorHex }} />
                                    <span className="text-sm font-medium text-foreground">{l.name}</span>
                                    <span className="text-xs text-muted-foreground">{l.isPassing ? "Aprueba" : "No aprueba"}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Input
                                        type="number"
                                        step={step}
                                        aria-label={`Mínimo de ${l.name}`}
                                        value={l.minScore}
                                        onChange={(e) => updateLevel(i, { minScore: e.target.value })}
                                        onBlur={() => !isNaN(Number(l.minScore)) && updateLevel(i, { minScore: Number(l.minScore).toFixed(decimals) })}
                                        className="w-24"
                                    />
                                    <span className="text-muted-foreground">–</span>
                                    <Input
                                        type="number"
                                        step={step}
                                        aria-label={`Máximo de ${l.name}`}
                                        value={l.maxScore}
                                        onChange={(e) => updateLevel(i, { maxScore: e.target.value })}
                                        onBlur={() => !isNaN(Number(l.maxScore)) && updateLevel(i, { maxScore: Number(l.maxScore).toFixed(decimals) })}
                                        className="w-24"
                                    />
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <div className="flex justify-end">
                <Button type="button" onClick={handleSave} disabled={updateSetup.isPending}>
                    {updateSetup.isPending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </div>

            <section className="space-y-4">
                <div className="space-y-1">
                    <h3 className="text-sm font-medium text-foreground">Descriptores de desempeño</h3>
                    <p className="text-xs text-muted-foreground">El juicio valorativo que recibe cada estudiante según su nivel, por periodo.</p>
                </div>
                {periods.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                        Esta clase aún no tiene periodos.
                    </p>
                ) : (
                    <ul className="divide-y divide-border rounded-lg border border-border">
                        {periods.map((p) => (
                            <li key={p.id} className="flex items-center justify-between gap-3 px-4 py-3">
                                <span className="text-sm font-medium text-foreground">{p.name}</span>
                                <Button type="button" variant="outline" size="sm" onClick={() => setDescriptorsPeriod({ id: p.id as string, name: p.name })}>
                                    Editar descriptores
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </section>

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

            <PeriodDescriptorsDialog
                open={descriptorsPeriod !== null}
                onOpenChange={(open) => !open && setDescriptorsPeriod(null)}
                classId={classId}
                periodId={descriptorsPeriod?.id}
                periodName={descriptorsPeriod?.name}
                performanceLevels={setup.performanceLevels}
            />
        </div>
    )
}

export function GradingSection({ classId }: { classId: string }) {
    const { data: setup, isLoading } = useClassGradingSetup(classId)
    if (isLoading || !setup) {
        return <LenioLoader inline area="classSettings" minHeight="12rem" />
    }
    // Si la escala cambia en el servidor (por ejemplo al elegir otra), se vuelve a montar el formulario con los valores nuevos.
    // La llave depende de los valores y no de la hora de la consulta, para no borrar lo que se está editando al refrescar.
    const signature = JSON.stringify([setup.minGrade, setup.maxGrade, setup.passingGrade, setup.decimalPlaces, setup.roundingMethod, setup.performanceLevels, setup.sourceTemplate?.id])
    return <GradingForm key={signature} classId={classId} setup={setup} />
}
