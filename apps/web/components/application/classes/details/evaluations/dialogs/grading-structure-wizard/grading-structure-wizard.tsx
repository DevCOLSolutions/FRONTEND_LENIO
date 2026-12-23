"use client"

import React, { useMemo, useRef, useState } from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Check, ChevronDown, Copy, ListChecks, Trash2, X, BookTemplate, Layers } from "lucide-react"
import { EjeIcon, InstrumentoIcon, ActividadIcon } from "../../evaluation-icons"
import { notify } from "@/store/alert-store"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { FieldError } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Switch } from "@workspace/ui/components/switch"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { ColorDot, PercentInput, nodeHelp } from "../node-dialog-parts"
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
    cloneNodes,
    copyActivitiesToNamesakes,
    hasNamesake,
    isSum100,
    sumWeights,
    validateStructure,
    withEqualWeights,
    type DraftNode,
    pruneToDepth,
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
    { title: "Ejes", heading: "Ejes de evaluación", help: nodeHelp.eje },
    { title: "Instrumentos", heading: "Instrumentos de evaluación", help: nodeHelp.instrumento },
    {
        title: "Actividades",
        heading: "Actividades",
        help: "Una actividad es la tarea con fecha que el estudiante realiza y recibe una calificación, por ejemplo Taller 1: fracciones. Aquí se registran las notas. Puedes agregar solo las que ya conoces.",
    },
    {
        title: "Revisar",
        heading: "Así queda tu estructura",
        help: "Podrás cambiarla después desde el calificador, y guardarla como plantilla para reutilizarla en otras clases.",
    },
]
const LAST_STEP = STEPS.length
const STEP_ICONS = [EjeIcon, InstrumentoIcon, ActividadIcon, ListChecks]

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
    namePlaceholder: string
    nameLabel: string
    weightLabel: string
    /** Color por defecto; sin él la fila no tiene selector de color (actividades) */
    color?: string
    onChange: (patch: Partial<DraftNode>) => void
    onRemove: () => void
}

/** Una fila simple: color, nombre, porcentaje y quitar. */
function Row({ node, namePlaceholder, nameLabel, weightLabel, color, onChange, onRemove }: RowProps) {
    return (
        <li className="py-1.5">
            <div className="flex items-center gap-2">
                {color && <ColorDot value={node.colorHex || color} onChange={(colorHex) => onChange({ colorHex })} />}
                <Input
                    aria-label={nameLabel}
                    value={node.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                    placeholder={namePlaceholder}
                    className="h-10 min-w-0 flex-1 text-sm"
                />
                <PercentInput label={weightLabel} value={parseWeight(node.weight) ?? 0} onChange={(value) => onChange({ weight: value ? String(value) : "" })} />
                <Button type="button" variant="ghost" size="icon" aria-label={`Quitar: ${nameLabel}`} title="Quitar" onClick={onRemove}>
                    <Trash2 className="size-4" />
                </Button>
            </div>
        </li>
    )
}

/** Lo que va debajo de cada lista: agregar, repartir y cuánto suman */
function ListFooter({ items, addLabel, addIcon: Icon, onAdd, onShare, children }: { items: DraftNode[]; addLabel: string; addIcon: typeof EjeIcon; onAdd: () => void; onShare: () => void; children?: React.ReactNode }) {
    const total = round2(sumWeights(items))
    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
                <Button type="button" variant="ghost" size="sm" onClick={onAdd}>
                    <Icon className="size-4" />
                    {addLabel}
                </Button>
                {items.length > 1 && (
                    <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={onShare}>
                        Repartir por igual
                    </Button>
                )}
                {children}
            </div>
            {items.length > 0 && (
                <p className={cn("text-sm tabular-nums", isSum100(items) ? "text-muted-foreground" : "text-destructive")}>
                    {isSum100(items) ? "" : total > 100 ? `Sobra ${round2(total - 100)} % · ` : `Falta ${round2(100 - total)} % · `}
                    Total <span className="font-medium">{total} %</span>
                </p>
            )}
        </div>
    )
}

/** Encabezado de un bloque: deja claro de qué eje o instrumento es la lista */
function BlockTitle({ kind, node, icon: Icon, color }: { kind: string; node: DraftNode; icon: typeof EjeIcon; color?: string }) {
    return (
        <div className="flex items-center gap-2 text-sm">
            <Icon className="size-4 shrink-0" style={{ color }} />
            <span className="text-muted-foreground">{kind}</span>
            <span className="min-w-0 font-medium break-words text-foreground">{node.name.trim() || "Sin nombre"}</span>
            {node.weight && <span className="text-muted-foreground tabular-nums">{round2(parseWeight(node.weight) ?? 0)} %</span>}
        </div>
    )
}

/** Un eje o instrumento plegado: cerrado se ve qué lleva y si le falta algo */
function Section({ node, icon: Icon, items, one, many, open, onOpenChange, children }: { node: DraftNode; icon: typeof EjeIcon; items: DraftNode[]; one: string; many: string; open: boolean; onOpenChange: (open: boolean) => void; children: React.ReactNode }) {
    const total = round2(sumWeights(items))
    const unnamed = items.some((item) => !item.name.trim())
    const problem = items.length === 0 ? "" : unnamed ? "Falta un nombre" : !isSum100(items) ? `Suma ${total} %` : ""
    return (
        <Collapsible open={open} onOpenChange={onOpenChange} className="rounded-xl border border-border">
            <CollapsibleTrigger className="flex w-full items-center gap-2 px-3 py-3 text-left text-sm">
                <Icon className="size-4 shrink-0" style={{ color: node.colorHex }} />
                <span className="min-w-0 flex-1 font-medium break-words text-foreground">{node.name.trim()}</span>
                <span className={cn("shrink-0", problem ? "text-destructive" : "text-muted-foreground")}>
                    {problem || (items.length === 0 ? `Sin ${many}` : `${items.length} ${items.length === 1 ? one : many}`)}
                </span>
                <ChevronDown className={cn("size-4 shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
            </CollapsibleTrigger>
            <CollapsibleContent className="border-t border-border px-3 py-2">{children}</CollapsibleContent>
        </Collapsible>
    )
}

/** Los ejes en los que se repite la lista */
function AxisNames({ axes }: { axes: DraftNode[] }) {
    return (
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
            {axes.map((axis) => (
                <li key={axis.id} className="flex items-center gap-1.5 text-sm text-foreground">
                    <span className="size-2.5 shrink-0 rounded-full bg-primary" style={{ backgroundColor: axis.colorHex }} aria-hidden />
                    {axis.name.trim() || "Sin nombre"}
                </li>
            ))}
        </ul>
    )
}

/** Instrumentos con sus actividades, para la revisión */
function ReviewInstruments({ instruments }: { instruments: DraftNode[] }) {
    return (
        <ul className="space-y-2">
            {instruments.map((instrument) => (
                <li key={instrument.id}>
                    <div className="flex items-center gap-2 text-sm">
                        <InstrumentoIcon className="size-4 shrink-0" style={{ color: instrument.colorHex }} />
                        <span className="min-w-0 flex-1 break-words text-foreground">{instrument.name.trim()}</span>
                        <span className="text-muted-foreground tabular-nums">{round2(parseWeight(instrument.weight) ?? 0)} %</span>
                    </div>
                    {instrument.children.length > 0 && (
                        <ul className="mt-1 space-y-0.5 pl-6">
                            {instrument.children.map((activity) => (
                                <li key={activity.id} className="flex items-center gap-2 text-xs text-muted-foreground">
                                    <ActividadIcon className="size-3 shrink-0" />
                                    <span className="min-w-0 flex-1 break-words">{activity.name.trim()}</span>
                                    <span className="tabular-nums">{round2(parseWeight(activity.weight) ?? 0)} %</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </li>
            ))}
        </ul>
    )
}

function WizardBody({ onOpenChange, classId, className, schemeId, periodId, periodName, setup }: GradingStructureWizardProps) {
    const [step, setStep] = useState(1)
    const [openAxis, setOpenAxis] = useState<string>()
    const [openInstrument, setOpenInstrument] = useState<string>()
    const [axes, setAxes] = useState<DraftNode[]>(() => initialAxes(setup))
    // Si el profe lo enciende, los instrumentos y actividades se escriben una sola vez para todos los ejes
    const [sameForAll, setSameForAll] = useState(false)
    const [shared, setShared] = useState<DraftNode[]>([])
    const sharedAtStart = useRef(shared)
    const [saveAsTemplate, setSaveAsTemplate] = useState(false)
    const [templateName, setTemplateName] = useState("")

    const createScheme = useCreateEvaluationScheme(classId)
    const bulkCreate = useBulkCreateEvaluationNodes(classId)
    // Guarda la estructura (ejes, instrumentos, actividades y pesos) como plantilla de estructura, no la escala de valoración.
    const { saveAsTemplate: saveTemplate } = useEvaluationTemplateMutations()
    const isSubmitting = createScheme.isPending || bulkCreate.isPending || saveTemplate.isPending

    const isShared = sameForAll && axes.length > 1
    /** La estructura tal como se va a crear */
    const tree = useMemo(() => (isShared ? axes.map((axis) => ({ ...axis, children: shared })) : axes), [isShared, axes, shared])
    const validation = useMemo(() => validateStructure(tree), [tree])
    const canCreateScheme = Boolean(schemeId) || Boolean(setup)
    /** Solo cuenta lo que ya se ha pedido: en el paso de ejes no importa lo que haya más abajo */
    const stepIsValid = useMemo(() => validateStructure(pruneToDepth(tree, step)).isValid, [tree, step])

    const update = (id: string, patch: Partial<DraftNode>) => {
        setAxes((prev) => mapNode(prev, id, (n) => ({ ...n, ...patch })))
        setShared((prev) => mapNode(prev, id, (n) => ({ ...n, ...patch })))
    }
    const remove = (id: string) => {
        setAxes((prev) => removeNode(prev, id))
        setShared((prev) => removeNode(prev, id))
    }
    /** El nuevo arranca con el porcentaje que falta */
    const nextNode = (siblings: DraftNode[], colorHex?: string): DraftNode => {
        const free = round2(100 - sumWeights(siblings))
        return { ...blankNode(colorHex), weight: free > 0 ? String(free) : "" }
    }
    const addChild = (parentId: string, colorHex?: string) => {
        const append = (n: DraftNode) => ({ ...n, children: [...n.children, nextNode(n.children, colorHex)] })
        setAxes((prev) => mapNode(prev, parentId, append))
        setShared((prev) => mapNode(prev, parentId, append))
    }
    const spreadEqually = (parentId: string) => {
        const share = (n: DraftNode) => ({ ...n, children: withEqualWeights(n.children) })
        setAxes((prev) => mapNode(prev, parentId, share))
        setShared((prev) => mapNode(prev, parentId, share))
    }

    function toggleSameForAll(value: boolean) {
        if (value) {
            // Se parte de lo que ya tenga el primer eje con instrumentos
            sharedAtStart.current = cloneNodes(axes.find((a) => a.children.length > 0)?.children ?? [], newId)
            setShared(sharedAtStart.current)
        } else if (shared !== sharedAtStart.current) {
            // Solo si se cambió algo: encender y apagar no borra lo que cada eje tenía
            setAxes((prev) => prev.map((axis) => ({ ...axis, children: cloneNodes(shared, newId) })))
        }
        setSameForAll(value)
    }

    const stepInfo = STEPS[step - 1]!

    function handleNext() {
        if (stepIsValid) setStep((s) => Math.min(LAST_STEP, s + 1))
    }

    async function handleCreate() {
        if (!validation.isValid || !canCreateScheme) return
        if (saveAsTemplate && !templateName.trim()) {
            notify.error("Falta el nombre", "Escribe un nombre para la plantilla de estructura.")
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
                payload: { parentNodeId: null, replaceExisting: false, nodes: buildBulkNodes(tree) },
            })
        } catch (err) {
            notify.error("No pudimos crear la estructura", getApiErrorMessage(err, "Revisa los datos e intenta nuevamente."))
            return
        }

        // La estructura ya quedó creada; guardar la plantilla es un paso aparte que no la deshace si falla.
        if (saveAsTemplate) {
            try {
                await saveTemplate.mutateAsync({ schemeId: targetSchemeId, newName: templateName.trim() })
                notify.success("Guardamos la estructura como plantilla", `${templateName.trim()} ya está disponible para otras clases.`, { icon: <BookTemplate className="size-5 text-primary" /> })
            } catch (err) {
                notify.error("Creamos la estructura, pero no pudimos guardarla como plantilla", getApiErrorMessage(err, "Puedes intentarlo de nuevo más tarde."))
            }
        }

        notify.success("Creamos la estructura", periodName ? `Ya puedes calificar en ${periodName}.` : "Ya puedes calificar.", { icon: <Layers className="size-5 text-primary" /> })
        onOpenChange(false)
    }

    const instrumentCount = tree.reduce((n, a) => n + a.children.length, 0)
    const activityCount = tree.reduce((n, a) => n + a.children.reduce((m, i) => m + i.children.length, 0), 0)
    const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`
    const stepSummary = (n: number) =>
        n === 1 ? plural(axes.length, "eje", "ejes") : n === 2 ? plural(instrumentCount, "instrumento", "instrumentos") : n === 3 ? plural(activityCount, "actividad", "actividades") : ""

    const sameSwitch = axes.length > 1 && (
        <label className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 px-3 py-2.5 text-sm text-foreground">
            Todos los ejes llevan los mismos instrumentos y actividades
            <Switch checked={sameForAll} onCheckedChange={toggleSameForAll} />
        </label>
    )

    const instrumentList = (parentId: string | null, instruments: DraftNode[], axisColor: string | undefined, extra?: React.ReactNode) => (
        <div className="space-y-1">
            <ul>
                {instruments.map((instrument, index) => (
                    <Row
                        key={instrument.id}
                        node={instrument}
                        color={axisColor || lenioPalette[0]!.hex}
                        nameLabel={`Nombre del instrumento ${index + 1}`}
                        weightLabel={`Porcentaje del instrumento ${index + 1}`}
                        namePlaceholder="Ej: Talleres"
                        onChange={(patch) => update(instrument.id, patch)}
                        onRemove={() => remove(instrument.id)}
                    />
                ))}
            </ul>
            <ListFooter
                items={instruments}
                addLabel="Agregar instrumento"
                addIcon={InstrumentoIcon}
                onAdd={() => (parentId ? addChild(parentId, axisColor) : setShared((prev) => [...prev, nextNode(prev, paletteHex(prev.length))]))}
                onShare={() => (parentId ? spreadEqually(parentId) : setShared(withEqualWeights))}
            >
                {extra}
            </ListFooter>
        </div>
    )

    const activityList = (instrument: DraftNode, index: number) => {
        const open = openInstrument === undefined ? index === 0 && instrument.id === tree.find((a) => a.children.length > 0)?.children[0]?.id : openInstrument === instrument.id
        return (
        <Section key={instrument.id} node={instrument} icon={InstrumentoIcon} items={instrument.children} one="actividad" many="actividades" open={open} onOpenChange={(value) => setOpenInstrument(value ? instrument.id : "")}>
            <ul>
                {instrument.children.map((activity, index) => (
                    <Row
                        key={activity.id}
                        node={activity}
                        nameLabel={`Nombre de la actividad ${index + 1}`}
                        weightLabel={`Porcentaje de la actividad ${index + 1}`}
                        namePlaceholder="Ej: Taller 1"
                        onChange={(patch) => update(activity.id, patch)}
                        onRemove={() => remove(activity.id)}
                    />
                ))}
            </ul>
            <ListFooter items={instrument.children} addLabel="Agregar actividad" addIcon={ActividadIcon} onAdd={() => addChild(instrument.id)} onShare={() => spreadEqually(instrument.id)}>
                {!isShared && instrument.children.length > 0 && hasNamesake(axes, instrument) && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setAxes((prev) => copyActivitiesToNamesakes(prev, instrument.id, newId))}>
                        <Copy className="size-4" />
                        Copiar a los otros ejes
                    </Button>
                )}
            </ListFooter>
        </Section>
        )
    }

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
                            const Icon = STEP_ICONS[i] ?? ListChecks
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
                <div className="space-y-1.5 pr-6">
                    <h3 className="font-heading text-xl font-medium tracking-tight">{stepInfo.heading}</h3>
                    <p className="text-sm text-muted-foreground">{stepInfo.help}</p>
                </div>

                {step === 1 && (
                    <div className="space-y-2">
                        <ul>
                            {axes.map((axis, index) => (
                                <Row
                                    key={axis.id}
                                    node={axis}
                                    color={paletteHex(index) || lenioPalette[0]!.hex}
                                    nameLabel={`Nombre del eje ${index + 1}`}
                                    weightLabel={`Porcentaje del eje ${index + 1}`}
                                    namePlaceholder="Ej: Saber"
                                    onChange={(patch) => update(axis.id, patch)}
                                    onRemove={() => remove(axis.id)}
                                />
                            ))}
                        </ul>
                        <ListFooter
                            items={axes}
                            addLabel="Agregar eje"
                            addIcon={EjeIcon}
                            onAdd={() => setAxes((prev) => [...prev, nextNode(prev, paletteHex(prev.length))])}
                            onShare={() => setAxes(withEqualWeights)}
                        />
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-3">
                        {sameSwitch}
                        {isShared ? (
                            <div className="space-y-3">
                                <AxisNames axes={axes} />
                                {instrumentList(null, shared, undefined)}
                            </div>
                        ) : (
                            axes.map((axis) => {
                                const sources = axes.filter((a) => a.id !== axis.id && a.children.length > 0)
                                return (
                                    <Section
                                        key={axis.id}
                                        node={axis}
                                        icon={EjeIcon}
                                        items={axis.children}
                                        one="instrumento"
                                        many="instrumentos"
                                        open={(openAxis ?? axes[0]?.id) === axis.id}
                                        onOpenChange={(value) => setOpenAxis(value ? axis.id : "")}
                                    >
                                        {instrumentList(
                                            axis.id,
                                            axis.children,
                                            axis.colorHex,
                                            axis.children.length === 0 && sources.length > 0 && (
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button type="button" variant="ghost" size="sm">
                                                            <Copy className="size-4" />
                                                            Copiar de otro eje
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="start" className="w-max">
                                                        {sources.map((source) => (
                                                            <DropdownMenuItem key={source.id} onSelect={() => update(axis.id, { children: cloneNodes(source.children, newId) })}>
                                                                {source.name.trim() || "Sin nombre"}
                                                            </DropdownMenuItem>
                                                        ))}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            )
                                        )}
                                    </Section>
                                )
                            })
                        )}
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-3">
                        {tree.every((axis) => axis.children.length === 0) ? (
                            <p className="text-sm text-muted-foreground">Aún no hay instrumentos, así que no hay dónde agregar actividades. Puedes volver al paso anterior o dejarlo así.</p>
                        ) : isShared ? (
                            <>
                                <AxisNames axes={axes} />
                                {shared.map(activityList)}
                            </>
                        ) : (
                            axes.filter((axis) => axis.children.length > 0).map((axis) => (
                                <section key={axis.id} className="space-y-2">
                                    <BlockTitle kind="Eje" node={axis} icon={EjeIcon} color={axis.colorHex} />
                                    <div className="space-y-2">
                                        {axis.children.map(activityList)}
                                    </div>
                                </section>
                            ))
                        )}
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-6">
                        <p className="text-sm text-muted-foreground">
                            {stepSummary(1)} · {stepSummary(2)} · {stepSummary(3)}
                        </p>
                        <ul className="divide-y divide-border">
                            {axes.map((axis) => (
                                <li key={axis.id} className="space-y-2 py-3">
                                    <div className="flex items-center gap-2 text-sm font-medium">
                                        <EjeIcon className="size-4 shrink-0" style={{ color: axis.colorHex }} />
                                        <span className="min-w-0 flex-1 break-words text-foreground">{axis.name.trim()}</span>
                                        <span className="text-foreground tabular-nums">{round2(parseWeight(axis.weight) ?? 0)} %</span>
                                    </div>
                                    {!isShared && axis.children.length > 0 && (
                                        <div className="pl-6">
                                            <ReviewInstruments instruments={axis.children} />
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                        {isShared && shared.length > 0 && (
                            <section className="space-y-2">
                                <p className="text-sm font-medium text-foreground">Cada eje lleva</p>
                                <ReviewInstruments instruments={shared} />
                            </section>
                        )}

                        <div className="space-y-3 border-t border-border pt-4">
                            <label className="flex items-center justify-between gap-3 text-sm text-foreground">
                                Guardar como plantilla para otras clases
                                <Switch checked={saveAsTemplate} onCheckedChange={setSaveAsTemplate} />
                            </label>
                            {saveAsTemplate && (
                                <Input
                                    aria-label="Nombre de la plantilla de estructura"
                                    value={templateName}
                                    onChange={(e) => setTemplateName(e.target.value)}
                                    placeholder="Nombre de la plantilla"
                                    className="h-10 text-sm"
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
                    <Button type="button" onClick={handleNext} disabled={!stepIsValid}>
                        Continuar
                        <ArrowRight className="size-4" />
                    </Button>
                ) : (
                    <Button type="button" onClick={handleCreate} disabled={isSubmitting || !canCreateScheme || !validation.isValid}>
                        {isSubmitting ? "Creando..." : "Crear estructura"}
                    </Button>
                )}
            </footer>
            </div>
        </>
    )
}
