"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import React, { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useClassGradingSetup, useUpdateClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import type { ClassGradingSetup, PerformanceLevelDto } from "@/types/gradebook"
import { ApiError, getApiErrorMessage } from "@/lib/api"
import { useApplyGradingTemplate, useGradingTemplates, useSaveTemplateFromClass } from "@/hooks/evaluations/use-grading-templates"
import { findSameScale, scaleOrigin, type ScaleOrigin } from "@/lib/class-scale"
import { ClassScaleHeader } from "./class-scale-header"
import { ChangeScaleDialog } from "../dialogs/change-scale-dialog"
import { SaveScaleDialog } from "../dialogs/save-scale-dialog"
import { buildGradingSetupRequest } from "../grading-setup-request"
import { notify } from "@/store/alert-store"
import { SettingsFooter } from "../settings-footer"
import { levelTops, levelsInOrder, passingFrom } from "@/lib/scale-levels"
import { LevelsEditor, type EditableLevel } from "./levels-editor"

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
        [...(setup.performanceLevels ?? [])]
            .sort((a, b) => a.minScore - b.minScore)
            .map((l) => ({
                name: l.name,
                shortCode: l.shortCode,
                isPassing: Boolean(l.isPassing),
                colorHex: l.colorHex,
                description: l.description,
                from: Number(l.minScore).toFixed(setup.decimalPlaces ?? 1),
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

    // Cómo queda la escala con lo escrito: el primer nivel empieza en la mínima y la aprobatoria sale de los niveles
    const froms = levels.map((l, i) => (i === 0 ? Number(minGrade) : Number(l.from)))
    const tops = levelTops(froms, Number(maxGrade), decimals)
    const passing = passingFrom(froms, levels.map((l) => l.isPassing))

    // Rangos guardados con huecos o cruces: se avisa y se pueden guardar ya corregidos
    const [needsFix] = useState(() => {
        const stored = [...(setup.performanceLevels ?? [])].sort((a, b) => a.minScore - b.minScore)
        if (stored.length === 0) return false
        const same = (a: number, b: number) => Math.abs(a - b) < 0.0001
        const storedTops = levelTops(stored.map((l) => Number(l.minScore)), Number(setup.maxGrade), setup.decimalPlaces ?? 1)
        const storedPassing = passingFrom(stored.map((l) => Number(l.minScore)), stored.map((l) => Boolean(l.isPassing)))
        return (
            !same(Number(stored[0]!.minScore), Number(setup.minGrade)) ||
            stored.some((l, i) => !same(Number(l.maxScore), storedTops[i]!)) ||
            (storedPassing !== undefined && !same(storedPassing, Number(setup.passingGrade)))
        )
    })

    const snapshot = JSON.stringify([minGrade, maxGrade, passingGrade, decimals, rounding, levels])
    const [initialSnapshot] = useState(snapshot)
    const canSave = snapshot !== initialSnapshot || needsFix

    const step = decimals === 0 ? "1" : decimals === 1 ? "0.1" : "0.01"

    const handleDecimalsChange = (value: string) => {
        const dec = Number(value)
        const fmt = (v: string) => (isNaN(Number(v)) ? v : Number(v).toFixed(dec))
        setDecimals(dec)
        setMinGrade(fmt(minGrade))
        setMaxGrade(fmt(maxGrade))
        setPassingGrade(fmt(passingGrade))
        setLevels((prev) => prev.map((l) => ({ ...l, from: fmt(l.from) })))
    }

    const updateLevel = (index: number, from: string) => setLevels((prev) => prev.map((l, i) => (i === index ? { ...l, from } : l)))

    const handleSave = async () => {
        const min = Number(minGrade)
        const max = Number(maxGrade)
        const pass = passing ?? Number(passingGrade)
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
        if (!levelsInOrder(froms, max)) {
            notify.error("Revisa los niveles", "Cada nivel debe empezar por encima del anterior, sin pasar la nota máxima.")
            return
        }
        const performanceLevels: PerformanceLevelDto[] = levels.map((l, i) => ({
            name: l.name,
            shortCode: l.shortCode,
            isPassing: l.isPassing,
            colorHex: l.colorHex,
            description: l.description,
            minScore: Number(froms[i]!.toFixed(decimals)),
            maxScore: Number(tops[i]!.toFixed(decimals)),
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
            notify.success("Guardamos los cambios", "Actualizamos la escala de esta clase.")
        } catch (err) {
            notify.error("No pudimos guardar", getApiErrorMessage(err, "Intenta nuevamente."))
        }
    }

    const handleChangeScale = async (templateId: string) => {
        try {
            await applyTemplate.mutateAsync({ templateId })
            notify.success("Cambiamos la plantilla", "La clase ya usa la escala y los niveles que elegiste.")
            setChangeOpen(false)
        } catch (err) {
            notify.error("No pudimos cambiar la plantilla", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    const handleSaveScale = async (values: { name: string; description: string | null }): Promise<string | void> => {
        try {
            await saveTemplate.mutateAsync({ name: values.name, description: values.description ?? undefined })
            notify.success("Guardamos la plantilla", `Ya puedes usar ${values.name} en tus otras clases.`)
            setSaveOpen(false)
        } catch (err) {
            if (err instanceof ApiError && err.code === "GradingTemplate.DuplicateName") return getApiErrorMessage(err)
            notify.error("No pudimos guardar la plantilla", getApiErrorMessage(err, "Intenta de nuevo."))
        }
    }

    return (
        <div className="flex flex-1 flex-col gap-6">
            <section className="space-y-4">
                <ClassScaleHeader origin={origin} onChange={() => setChangeOpen(true)} onSave={() => setSaveOpen(true)} />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {[
                        { id: "min-grade", label: "Nota mínima", value: minGrade, set: setMinGrade },
                        { id: "max-grade", label: "Nota máxima", value: maxGrade, set: setMaxGrade },
                        // Con niveles, la aprobatoria sale de ellos
                        ...(levels.length === 0 ? [{ id: "passing-grade", label: "Nota aprobatoria", value: passingGrade, set: setPassingGrade }] : []),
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

            {levels.length > 0 && (
                <div className="space-y-2">
                    <LevelsEditor levels={levels} min={Number(minGrade)} max={Number(maxGrade)} decimals={decimals} onChange={updateLevel} />
                    <p className="text-xs text-muted-foreground">
                        {passing !== undefined && levelsInOrder(froms, Number(maxGrade)) && <>Se aprueba desde {passing.toFixed(decimals).replace(".", ",")}. </>}
                        {needsFix && "Tus rangos guardados tienen huecos o cruces: al guardar quedan continuos."}
                    </p>
                </div>
            )}

            <SettingsFooter>
                <Button type="button" onClick={handleSave} disabled={updateSetup.isPending || !canSave}>
                    {updateSetup.isPending ? "Guardando…" : "Guardar cambios"}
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
