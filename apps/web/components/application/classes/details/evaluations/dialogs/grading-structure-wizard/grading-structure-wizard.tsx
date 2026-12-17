"use client"

import React, { useMemo, useState } from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Check, ClipboardCheck, Copy, FileText, FolderTree, ListChecks, Plus, Save, Scale, Trash2, X } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { SegmentedControl } from "@workspace/ui/components/segmented-control"
import { cn } from "@workspace/ui/lib/utils"
import { getApiErrorMessage } from "@/lib/api/translator"
import { lenioPalette } from "@/lib/palette"
import { useBulkCreateEvaluationNodes } from "@/hooks/evaluations/use-evaluation-nodes"
import { useCreateEvaluationScheme } from "@/hooks/evaluations/use-evaluation-schemes"
import { useEvaluationTemplateMutations } from "@/hooks/evaluations/use-evaluation-templates"
import type { ClassGradingSetup } from "@/types/gradebook"
import { parseWeight, round2 } from "@/components/application/modals/new-class/periods-utils"
import {
    buildBulkNodes,
    copyInstrumentsToEmptyAxes,
    isSum100,
    sumWeights,
    validateStructure,
    withEqualWeights,
    type DraftNode,
    type NodeErrors,
} from "./structure-utils"

interface GradingStructureWizardProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classId: string
    className?: string
    /** Esquema del periodo; si aún no existe, el asistente lo crea al finalizar. */
    schemeId?: string | null
    periodId?: string | null
    periodName?: string
    setup?: ClassGradingSetup | null
}

const STEPS = [
    {
        title: "Ejes",
        question: "¿Qué evalúo?",
        text: "Un eje es el gran criterio desde el que valoras el aprendizaje en el periodo, y cada uno pesa un porcentaje de la nota. Puede ser una dimensión (Saber, Hacer, Ser), una competencia, un desempeño o un solo eje que reúna todo.",
    },
    {
        title: "Instrumentos",
        question: "¿Con qué tipo de evidencia evalúo?",
        text: "Un instrumento agrupa actividades del mismo tipo dentro de un eje, como talleres, tareas, evaluaciones, proyectos o autoevaluación, y pesa un porcentaje del eje. Crea los de un eje y cópialos a los demás.",
    },
    {
        title: "Actividades",
        question: "¿En qué momento concreto evalúo?",
        text: "Una actividad es la tarea con fecha que el estudiante realiza y recibe una calificación, por ejemplo «Taller 1: fracciones». Aquí se registran las notas. Puedes agregar solo las que ya conoces.",
    },
    {
        title: "Revisar",
        question: "Así queda tu estructura",
        text: "Podrás cambiarla después desde el calificador, y guardarla como plantilla para reutilizarla en otras clases.",
    },
]
const LAST_STEP = STEPS.length
const STEP_ICONS = [FolderTree, ClipboardCheck, FileText, ListChecks]

function newId() {
    return crypto.randomUUID()
}

function paletteHex(index: number): string | undefined {
    return lenioPalette[index % lenioPalette.length]?.hex
}

function blankNode(colorHex?: string): DraftNode {
    return { id: newId(), name: "", weight: "", colorHex, children: [] }
}

/** Los ejes parten de las categorías de evaluación que la clase ya tiene en el servidor. */
function initialAxes(setup?: ClassGradingSetup | null): DraftNode[] {
    return (setup?.evaluationCategories ?? []).map((category, index) => ({
        id: newId(),
        name: category.name,
        weight: String(category.weightPercentage),
        colorHex: category.colorHex || paletteHex(index),
        children: [],
    }))
}

function mapNode(nodes: DraftNode[], id: string, fn: (node: DraftNode) => DraftNode): DraftNode[] {
    return nodes.map((node) => (node.id === id ? fn(node) : { ...node, children: mapNode(node.children, id, fn) }))
}

function removeNode(nodes: DraftNode[], id: string): DraftNode[] {
    return nodes.filter((node) => node.id !== id).map((node) => ({ ...node, children: removeNode(node.children, id) }))
}

export function GradingStructureWizard(props: GradingStructureWizardProps) {
    const { open, onOpenChange } = props
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                showGlow
                showCloseButton={false}
                onInteractOutside={(e) => e.preventDefault()}
                className="flex h-[min(46rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 select-text sm:max-w-4xl"
            >
                {/* Se monta al abrir y se desmonta al cerrar: cada apertura parte de cero. */}
                {open && <WizardBody {...props} />}
            </DialogContent>
        </Dialog>
    )
}

interface RowProps {
    node: DraftNode
    errors?: NodeErrors
    namePlaceholder: string
    nameLabel: string
    weightLabel: string
    onChange: (patch: Partial<DraftNode>) => void
    onRemove: () => void
}

/** Una fila simple: nombre, porcentaje y quitar. */
function Row({ node, errors, namePlaceholder, nameLabel, weightLabel, onChange, onRemove }: RowProps) {
    return (
        <div className="space-y-1">
            <div className="grid grid-cols-[1fr_6rem_auto] items-center gap-2">
                <Input
                    aria-label={nameLabel}
                    value={node.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                    placeholder={namePlaceholder}
                    aria-invalid={Boolean(errors?.name)}
                />
                <Input
                    aria-label={weightLabel}
                    inputMode="decimal"
                    value={node.weight}
                    onChange={(e) => onChange({ weight: e.target.value })}
                    placeholder="%"
                    aria-invalid={Boolean(errors?.weight)}
                />
                <Button type="button" variant="ghost" size="icon" aria-label={`Quitar: ${nameLabel}`} onClick={onRemove}>
                    <Trash2 className="size-4" />
                </Button>
            </div>
            {(errors?.name || errors?.weight) && <FieldError>{errors.name || errors.weight}</FieldError>}
        </div>
    )
}

function TotalBadge({ items }: { items: DraftNode[] }) {
    if (items.length === 0) return null
    return <Badge variant={isSum100(items) ? "success" : "warning"}>{round2(sumWeights(items))}% de 100%</Badge>
}

function WizardBody({ onOpenChange, classId, className, schemeId, periodId, periodName, setup }: GradingStructureWizardProps) {
    const [step, setStep] = useState(1)
    const [showErrors, setShowErrors] = useState(false)
    const [axes, setAxes] = useState<DraftNode[]>(() => initialAxes(setup))
    const [activeAxisId, setActiveAxisId] = useState<string | undefined>(undefined)
    const [saveAsTemplate, setSaveAsTemplate] = useState(false)
    const [templateName, setTemplateName] = useState("")

    const createScheme = useCreateEvaluationScheme(classId)
    const bulkCreate = useBulkCreateEvaluationNodes(classId)
    // Guarda la estructura (ejes, instrumentos, actividades y pesos) como plantilla de estructura, no la escala de valoración.
    const { saveAsTemplate: saveTemplate } = useEvaluationTemplateMutations()
    const isSubmitting = createScheme.isPending || bulkCreate.isPending || saveTemplate.isPending

    const validation = useMemo(() => validateStructure(axes), [axes])
    const canCreateScheme = Boolean(schemeId) || Boolean(setup)
    const errorsFor = (id: string) => (showErrors ? validation.byNode[id] : undefined)

    const activeAxis = axes.find((a) => a.id === activeAxisId) ?? axes[0]
    const stepInfo = STEPS[step - 1]!
    const otherAxesWithoutInstruments = activeAxis
        ? axes.some((a) => a.id !== activeAxis.id && a.children.length === 0)
        : false

    const update = (id: string, patch: Partial<DraftNode>) => setAxes((prev) => mapNode(prev, id, (n) => ({ ...n, ...patch })))
    const remove = (id: string) => setAxes((prev) => removeNode(prev, id))
    const addChild = (parentId: string) =>
        setAxes((prev) => mapNode(prev, parentId, (n) => ({ ...n, children: [...n.children, blankNode()] })))
    const spreadEqually = (parentId: string) =>
        setAxes((prev) => mapNode(prev, parentId, (n) => ({ ...n, children: withEqualWeights(n.children) })))

    function handleNext() {
        if (!validation.isValid) {
            setShowErrors(true)
            return
        }
        setShowErrors(false)
        setStep((s) => Math.min(LAST_STEP, s + 1))
    }

    async function handleCreate() {
        if (!validation.isValid || !canCreateScheme) {
            setShowErrors(true)
            return
        }
        if (saveAsTemplate && !templateName.trim()) {
            sileo.error({ title: "Falta el nombre", description: "Escribe un nombre para la plantilla de estructura." })
            return
        }
        let targetSchemeId = schemeId
        try {
            if (!targetSchemeId && setup) {
                const scheme = await createScheme.mutateAsync({
                    name: [className, periodName].filter(Boolean).join(" - ") || "Estructura de evaluación",
                    scaleMin: setup.minGrade,
                    scaleMax: setup.maxGrade,
                    passingScore: setup.passingGrade,
                    decimalPlaces: setup.decimalPlaces,
                    isTemplate: false,
                    classId,
                    academicPeriodId: periodId || null,
                })
                targetSchemeId = scheme.publicId || scheme.id
            }
            if (!targetSchemeId) return

            await bulkCreate.mutateAsync({
                schemeId: targetSchemeId,
                payload: { parentNodeId: null, replaceExisting: false, nodes: buildBulkNodes(axes) },
            })
        } catch (err) {
            sileo.error({
                title: "No se pudo crear la estructura",
                description: getApiErrorMessage(err, "Revisa los datos e intenta nuevamente."),
            })
            return
        }

        // La estructura ya quedó creada; guardar la plantilla es un paso aparte que no la deshace si falla.
        if (saveAsTemplate) {
            try {
                await saveTemplate.mutateAsync({ schemeId: targetSchemeId, newName: templateName.trim() })
                sileo.success({ title: "Guardamos la estructura como plantilla", description: `«${templateName.trim()}» ya está disponible para otras clases.` })
            } catch (err) {
                sileo.error({
                    title: "Creamos la estructura, pero no pudimos guardarla como plantilla",
                    description: getApiErrorMessage(err, "Puedes intentarlo de nuevo más tarde."),
                })
            }
        }

        sileo.success({
            title: "Estructura creada",
            description: periodName ? `Ya puedes calificar en ${periodName}.` : "Ya puedes calificar.",
        })
        onOpenChange(false)
    }

    const instrumentCount = axes.reduce((n, a) => n + a.children.length, 0)
    const activityCount = axes.reduce((n, a) => n + a.children.reduce((m, i) => m + i.children.length, 0), 0)
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
    const stepSummary = (n: number) =>
        n === 1 ? plural(axes.length, "eje", "ejes") : n === 2 ? plural(instrumentCount, "instrumento", "instrumentos") : n === 3 ? plural(activityCount, "actividad", "actividades") : ""

    const axisSelector = (
        <SegmentedControl
            ariaLabel="Eje"
            value={activeAxis?.id ?? ""}
            onValueChange={setActiveAxisId}
            options={axes.map((axis) => ({ value: axis.id, label: axis.name.trim() || "Sin nombre" }))}
            className="flex-wrap"
        />
    )

    return (
        <>
            <DialogTitle className="sr-only">Estructura de evaluación</DialogTitle>

            {/* Barra lateral: marca, título y pasos */}
            <aside className="hidden w-64 shrink-0 flex-col gap-8 border-r border-border/60 bg-muted/30 p-6 md:flex">
                <div className="flex items-center gap-2">
                    <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                    <span className="font-heading text-lg font-semibold">Lenio</span>
                </div>
                <div className="space-y-1.5">
                    <h2 className="font-heading text-2xl leading-tight font-medium tracking-tight">Estructura de evaluación</h2>
                    <p className="text-sm text-muted-foreground">{periodName ? `${periodName} · ` : ""}Completa estos pasos para crearla.</p>
                </div>
                <nav aria-label="Progreso del asistente">
                    <ol className="flex flex-col">
                        {STEPS.map((info, i) => {
                            const number = i + 1
                            const done = number < step
                            const current = number === step
                            const Icon = STEP_ICONS[i] ?? FileText
                            return (
                                <li key={info.title} className="relative">
                                    {i < STEPS.length - 1 && (
                                        <span aria-hidden className={cn("absolute top-9 -bottom-2 left-4.5 w-px -translate-x-1/2", done ? "bg-primary/40" : "bg-border")} />
                                    )}
                                    <button
                                        type="button"
                                        disabled={!done || isSubmitting}
                                        onClick={() => setStep(number)}
                                        aria-current={current ? "step" : undefined}
                                        className={cn("flex w-full items-start gap-3 rounded-lg px-1 py-2 text-left text-sm transition-colors enabled:cursor-pointer", current ? "text-foreground" : "text-muted-foreground enabled:hover:text-foreground")}
                                    >
                                        <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors", current && "border-primary bg-primary text-primary-foreground", done && "border-primary/30 bg-primary/10 text-primary", !current && !done && "border-border bg-card")}>
                                            {done ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
                                        </span>
                                        <span className="min-w-0 pt-0.5">
                                            <span className={cn("block truncate leading-6", current && "font-medium")}>{info.title}</span>
                                            {done && stepSummary(number) && <span className="block truncate text-xs text-muted-foreground">{stepSummary(number)}</span>}
                                        </span>
                                    </button>
                                </li>
                            )
                        })}
                    </ol>
                </nav>
            </aside>

            <div className="relative flex min-w-0 flex-1 flex-col">
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => onOpenChange(false)} disabled={isSubmitting} title="Cerrar (Esc)" className="absolute top-3 right-3 z-10 text-muted-foreground">
                    <X className="size-4" />
                    <span className="sr-only">Cerrar</span>
                </Button>

                {/* Progreso en pantallas pequeñas */}
                <div className="space-y-2 border-b border-border/60 px-4 py-3 pr-14 text-sm md:hidden">
                    <p><span className="text-muted-foreground">Paso {step} de {LAST_STEP}</span> <span className="font-medium">{stepInfo.title}</span></p>
                    <div className="h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / LAST_STEP) * 100}%` }} /></div>
                </div>

            <div className="flex-1 space-y-6 overflow-x-hidden overflow-y-auto px-6 py-6 sm:px-8">
                <div className="space-y-1">
                    <h3 className="font-heading text-xl font-medium tracking-tight">{stepInfo.question}</h3>
                    <p className="text-sm text-muted-foreground">{stepInfo.text}</p>
                </div>

                {step === 1 && (
                    <div className="space-y-4">
                        <div className="space-y-2">
                            {axes.map((axis, index) => (
                                <Row
                                    key={axis.id}
                                    node={axis}
                                    errors={errorsFor(axis.id)}
                                    nameLabel={`Nombre del eje ${index + 1}`}
                                    weightLabel={`Porcentaje del eje ${index + 1}`}
                                    namePlaceholder="Ej: Saber"
                                    onChange={(patch) => update(axis.id, patch)}
                                    onRemove={() => remove(axis.id)}
                                />
                            ))}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-2">
                                <Button type="button" variant="outline" onClick={() => setAxes((prev) => [...prev, blankNode(paletteHex(prev.length))])}>
                                    <Plus className="size-4" />
                                    Agregar eje
                                </Button>
                                {axes.length > 1 && (
                                    <Button type="button" variant="ghost" onClick={() => setAxes((prev) => withEqualWeights(prev))}>
                                        <Scale className="size-4" />
                                        Repartir en partes iguales
                                    </Button>
                                )}
                            </div>
                            <TotalBadge items={axes} />
                        </div>
                        {showErrors && validation.list && <FieldError>{validation.list}</FieldError>}
                    </div>
                )}

                {step === 2 && activeAxis && (
                    <div className="space-y-4">
                        {axisSelector}
                        <div className="space-y-2">
                            {activeAxis.children.map((instrument, index) => (
                                <Row
                                    key={instrument.id}
                                    node={instrument}
                                    errors={errorsFor(instrument.id)}
                                    nameLabel={`Nombre del instrumento ${index + 1}`}
                                    weightLabel={`Porcentaje del instrumento ${index + 1}`}
                                    namePlaceholder="Ej: Talleres"
                                    onChange={(patch) => update(instrument.id, patch)}
                                    onRemove={() => remove(instrument.id)}
                                />
                            ))}
                            {activeAxis.children.length === 0 && (
                                <p className="text-sm text-muted-foreground">Este eje aún no tiene instrumentos. Puedes dejarlo así.</p>
                            )}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-2">
                                <Button type="button" variant="outline" onClick={() => addChild(activeAxis.id)}>
                                    <Plus className="size-4" />
                                    Agregar instrumento
                                </Button>
                                {activeAxis.children.length > 1 && (
                                    <Button type="button" variant="ghost" onClick={() => spreadEqually(activeAxis.id)}>
                                        <Scale className="size-4" />
                                        Repartir en partes iguales
                                    </Button>
                                )}
                                {activeAxis.children.length > 0 && otherAxesWithoutInstruments && (
                                    <Button
                                        type="button"
                                        variant="ghost"
                                        onClick={() => setAxes((prev) => copyInstrumentsToEmptyAxes(prev, activeAxis.id, newId))}
                                    >
                                        <Copy className="size-4" />
                                        Copiar a los otros ejes
                                    </Button>
                                )}
                            </div>
                            <TotalBadge items={activeAxis.children} />
                        </div>
                        {errorsFor(activeAxis.id)?.children && <FieldError>{errorsFor(activeAxis.id)?.children}</FieldError>}
                        {activeAxis.children.length > 0 && otherAxesWithoutInstruments && (
                            <p className="text-xs text-muted-foreground">Copiar solo llena los ejes que todavía no tienen instrumentos.</p>
                        )}
                    </div>
                )}

                {step === 3 && activeAxis && (
                    <div className="space-y-4">
                        {axisSelector}
                        {activeAxis.children.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                Este eje no tiene instrumentos, así que no hay dónde agregar actividades. Puedes volver al paso anterior o dejarlo así.
                            </p>
                        ) : (
                            <div className="space-y-6">
                                {activeAxis.children.map((instrument) => (
                                    <div key={instrument.id} className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-sm font-medium text-foreground">{instrument.name.trim()}</span>
                                            <TotalBadge items={instrument.children} />
                                        </div>
                                        {instrument.children.map((activity, index) => (
                                            <Row
                                                key={activity.id}
                                                node={activity}
                                                errors={errorsFor(activity.id)}
                                                nameLabel={`Nombre de la actividad ${index + 1}`}
                                                weightLabel={`Porcentaje de la actividad ${index + 1}`}
                                                namePlaceholder="Ej: Taller 1"
                                                onChange={(patch) => update(activity.id, patch)}
                                                onRemove={() => remove(activity.id)}
                                            />
                                        ))}
                                        <div className="flex flex-wrap gap-2">
                                            <Button type="button" variant="outline" size="sm" onClick={() => addChild(instrument.id)}>
                                                <Plus className="size-3.5" />
                                                Agregar actividad
                                            </Button>
                                            {instrument.children.length > 1 && (
                                                <Button type="button" variant="ghost" size="sm" onClick={() => spreadEqually(instrument.id)}>
                                                    <Scale className="size-3.5" />
                                                    Repartir en partes iguales
                                                </Button>
                                            )}
                                        </div>
                                        {errorsFor(instrument.id)?.children && <FieldError>{errorsFor(instrument.id)?.children}</FieldError>}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-6">
                        <div className="space-y-5">
                            {axes.map((axis) => (
                                <div key={axis.id} className="space-y-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="flex items-center gap-2 text-sm font-medium text-foreground">
                                            <span className="size-2.5 shrink-0 rounded-lg" style={{ backgroundColor: axis.colorHex }} aria-hidden />
                                            {axis.name.trim()}
                                        </span>
                                        <span className="text-sm text-muted-foreground">{round2(parseWeight(axis.weight) ?? 0)}%</span>
                                    </div>
                                    {axis.children.length === 0 ? (
                                        <p className="pl-4 text-xs text-muted-foreground">Sin instrumentos por ahora.</p>
                                    ) : (
                                        <ul className="space-y-1.5 pl-4">
                                            {axis.children.map((instrument) => (
                                                <li key={instrument.id} className="text-sm">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-foreground">{instrument.name.trim()}</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {round2(parseWeight(instrument.weight) ?? 0)}% del eje
                                                        </span>
                                                    </div>
                                                    {instrument.children.length > 0 && (
                                                        <p className="text-xs text-muted-foreground">
                                                            {instrument.children.map((a) => a.name.trim()).join(" · ")}
                                                        </p>
                                                    )}
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            ))}
                        </div>

                        <div className="space-y-3 rounded-lg bg-muted/40 p-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-sm font-medium text-foreground">Plantilla de estructura</p>
                                    <p className="text-xs text-muted-foreground">Guarda esta estructura para usarla en otras clases.</p>
                                </div>
                                <Button
                                    type="button"
                                    variant={saveAsTemplate ? "secondary" : "outline"}
                                    aria-pressed={saveAsTemplate}
                                    onClick={() => setSaveAsTemplate((v) => !v)}
                                >
                                    <Save className="size-4" />
                                    Guardar como plantilla
                                </Button>
                            </div>
                            {saveAsTemplate && (
                                <Input
                                    aria-label="Nombre de la plantilla de estructura"
                                    value={templateName}
                                    onChange={(e) => setTemplateName(e.target.value)}
                                    placeholder="Nombre de la plantilla de estructura"
                                    autoFocus
                                />
                            )}
                        </div>

                        {!canCreateScheme && (
                            <FieldError>No se pudo leer la configuración de la clase para crear la estructura. Recarga la página.</FieldError>
                        )}
                    </div>
                )}
            </div>

            <footer className="flex h-16 shrink-0 items-center justify-between border-t border-border/60 bg-popover px-6 select-none">
                <Button
                    type="button"
                    variant="outline"
                    onClick={() => (step === 1 ? onOpenChange(false) : setStep((s) => s - 1))}
                    disabled={isSubmitting}
                >
                    {step === 1 ? null : <ArrowLeft className="size-4" />}
                    {step === 1 ? "Cancelar" : "Volver"}
                </Button>
                {step < LAST_STEP ? (
                    <Button type="button" onClick={handleNext}>
                        Continuar
                        <ArrowRight className="size-4" />
                    </Button>
                ) : (
                    <Button type="button" onClick={handleCreate} disabled={isSubmitting || !canCreateScheme}>
                        {isSubmitting ? "Creando..." : "Crear estructura"}
                    </Button>
                )}
            </footer>
            </div>
        </>
    )
}
