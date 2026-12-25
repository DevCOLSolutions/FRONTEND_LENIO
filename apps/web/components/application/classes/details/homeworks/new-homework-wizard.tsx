"use client"

import Image from "next/image"
import dynamic from "next/dynamic"
import { useMemo, useRef, useState } from "react"
import { useToday } from "@/hooks/use-today"
import { getPeriodStatus, suggestPeriod } from "@/lib/current-period"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { ArrowLeft, ArrowRight, BarChart3, ChevronDown, CircleHelp, CalendarClock, CalendarPlus, Check, FileText, Folder, Paperclip, Plus, Send, Shuffle, Trash2, Upload, Users, X, ClipboardList, PencilLine } from "lucide-react"
import { notify } from "@/store/alert-store"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { Textarea } from "@workspace/ui/components/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { formatBytes } from "@/lib/bytesFormat"
import { formatDate } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { useAuthStore } from "@/store/auth-store"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { useClases } from "@/hooks/classes/use-clases"
import { useCreateTarea, useTareaCopies, useUpdateTarea } from "@/hooks/homeworks/use-homeworks"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { useGradebookGrid } from "@/hooks/evaluations/use-gradebook-grid"
import { AUDIENCIA_TO_API, TIPO_TO_API, toDateTimeInput, copyProblems } from "@/lib/homeworks"
import type { Clase } from "@/types/classes"
import { AmpliacionTarea, CreateAssignmentPayload, EstadoTarea, Tarea, TipoEntrega } from "@/types/homeworks"
import { ColorPicker } from "../../../color-picker"
import { ActivitySuggestionField } from "./activity-suggestion-field"
import { StudentPicker, studentIdOf } from "./homework-student-picker"
import { getApiErrorMessage } from "@/lib/api/translator"
import { DateTimePicker } from "@/components/ui/date-time-picker"
import { RepositoryPickerDialog, type RepositoryFile } from "./repository-picker-dialog"
import type { TareaBase } from "./copy-from-class-dialog"
import { HomeworkCopyPicker, classKey } from "./homework-copy-picker"
import { TIPO_ENTREGA_LABEL, TareaCard } from "./class-homework-card"

type Publicacion = "now" | "schedule" | "draft"
type Destinatarios = "todos" | "especificos"

const GradingStructureWizard = dynamic(
    () => import("../evaluations/dialogs/grading-structure-wizard/grading-structure-wizard").then((m) => m.GradingStructureWizard),
    { ssr: false }
)

const STEPS = ["Detalles", "Fecha de entrega", "Asignar a", "Valoración", "Publicación"] as const

const TIPO_HINT: Record<TipoEntrega, string> = {
    "sin-entrega": "Los estudiantes solo leen la tarea",
    archivo: "Suben uno o más archivos",
    texto: "Responden escribiendo en la plataforma",
    "archivo-texto": "Escriben y pueden adjuntar archivos",
    cuaderno: "La hacen en su cuaderno y tú la revisas en clase",
    otra: "Tú defines cómo se entrega",
}

const TIPO_RESUMEN: Record<TipoEntrega, string> = {
    "sin-entrega": "Nada, solo leen la tarea",
    archivo: "Uno o más archivos",
    texto: "Un texto escrito en la plataforma",
    "archivo-texto": "Un texto y archivos",
    cuaderno: "La solución en el cuaderno",
    otra: "Lo que tú definas",
}

const PUBLICACION: Record<Publicacion, string> = {
    now: "Publicar ahora",
    schedule: "Programar publicación",
    draft: "Guardar como borrador",
}

interface NewHomeworkWizardProps {
    open: boolean
    claseId: string
    clase: Clase
    /** Tarea de la que se parte, al copiar de otra clase */
    base?: TareaBase | null
    /** Tarea que se está corrigiendo; sin ella se crea una nueva */
    editing?: Tarea | null
    /** Vuelve a la lista (al cancelar o al terminar) */
    onClose: () => void
}

/** Marca de campo obligatorio */
const Required = () => <span className="ml-0.5 text-destructive" aria-hidden>*</span>

function Block({ title, hint, help, children }: { title: string; hint?: string; help?: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <div>
                {!(STEPS as readonly string[]).includes(title) && (
                    <h4 className="flex items-center gap-1.5 text-sm font-medium text-foreground">
                        {title}
                        {help && (
                            <TooltipProvider delayDuration={200}>
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <button type="button" aria-label="Más información" className="cursor-help text-muted-foreground hover:text-foreground">
                                            <CircleHelp className="size-4" />
                                        </button>
                                    </TooltipTrigger>
                                    <TooltipContent side="right">{help}</TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        )}
                    </h4>
                )}
                {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
            {children}
        </section>
    )
}

function SummaryItem({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="min-w-0 space-y-0.5">
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="break-words text-sm font-medium text-foreground">{children}</dd>
        </div>
    )
}

export function NewHomeworkWizard({ open, claseId, clase, base, editing, onClose }: NewHomeworkWizardProps) {
    const user = useAuthStore((s) => s.user)
    const { data } = useEstudiantes(claseId)
    const students = useMemo(() => data?.items ?? [], [data])
    const createTarea = useCreateTarea(claseId)
    const updateTarea = useUpdateTarea(claseId)
    const { data: copies = [], isFetching: loadingCopies } = useTareaCopies(claseId, editing?.id)
    const [askScope, setAskScope] = useState(false)
    const [picking, setPicking] = useState(false)
    const [repoFiles, setRepoFiles] = useState<RepositoryFile[]>([])
    const [removedIds, setRemovedIds] = useState<string[]>([])
    const existing = (editing?.adjuntos ?? []).filter((a) => !removedIds.includes(a.id))
    // De qué tarea salen los valores iniciales
    const from = editing ?? base?.tarea

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const [step, setStep] = useState(0)
    const [showErrors, setShowErrors] = useState(false)

    // Paso 1
    const [titulo, setTitulo] = useState(from?.titulo ?? "")
    const [descripcion, setDescripcion] = useState(from?.descripcion ?? "")
    // Propuesta de la IA puesta en el formulario, con lo que había antes por si se quita
    const [propuesta, setPropuesta] = useState<{ id: string; antes: { titulo: string; descripcion: string; publicacion: Publicacion } } | null>(null)
    const [files, setFiles] = useState<File[]>(base?.files ?? [])
    const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega>(from?.tipoEntrega ?? "archivo")
    const [entregaOtra, setEntregaOtra] = useState(from?.entregaOtra ?? "")
    // Paso 2
    const [fechaLimite, setFechaLimite] = useState(() => toDateTimeInput(from?.fechaLimite))
    const [permitirTardias, setPermitirTardias] = useState(from?.permitirTardias ?? false)
    // De la tarea copiada solo pasan las ampliaciones para todo el curso: los estudiantes son otros
    const [ampliaciones, setAmpliaciones] = useState<AmpliacionTarea[]>(() =>
        (base?.tarea.ampliaciones ?? []).filter((a) => a.para === "todos").map((a) => ({ ...a, hasta: toDateTimeInput(a.hasta) }))
    )
    const [extPara, setExtPara] = useState<Destinatarios>("todos")
    const [extHasta, setExtHasta] = useState("")
    const [extIds, setExtIds] = useState<string[]>([])
    // Paso 3
    const [asignadaA, setAsignadaA] = useState<Destinatarios>(editing?.asignadaA ?? "todos")
    const [estudiantesIds, setEstudiantesIds] = useState<string[]>(editing?.estudiantesIds ?? [])
    // Paso 4: planilla de valoraciones
    const [enPlanilla, setEnPlanilla] = useState(false)
    const linked = Boolean(editing?.valoracionId)
    const [periodoId, setPeriodoId] = useState("")
    const [nodoId, setNodoId] = useState("")
    const [creandoEstructura, setCreandoEstructura] = useState(false)
    // Paso 5
    const [publicacion, setPublicacion] = useState<Publicacion>("now")
    const [scheduledAt, setScheduledAt] = useState("")
    const randomColor = () => lenioPalette[Math.floor(Math.random() * lenioPalette.length)]?.id ?? ""
    const [paletteId, setPaletteId] = useState<string>(() => from?.paletteId ?? randomColor())
    const [copyTo, setCopyTo] = useState<string[]>([])
    const { data: clasesData } = useClases()
    const otherClasses = useMemo(
        () => (clasesData?.items ?? []).filter((c) => !c.isArchived && c.id !== claseId && c.nanoId !== claseId),
        [clasesData, claseId]
    )

    const { data: gradingSetup } = useClassGradingSetup(claseId)
    const periodos = useMemo(() => (gradingSetup?.academicPeriods ?? []).filter((p) => !!p.id && !p.isClosed), [gradingSetup])
    // Con un solo periodo disponible no hay nada que elegir
    // Se sugiere el periodo en el que estamos hoy (o el próximo si es vacaciones); la persona puede cambiarlo
    const today = useToday()
    const sugerido = useMemo(() => suggestPeriod(periodos, today), [periodos, today])
    const periodoEfectivo = periodoId || sugerido?.id || (periodos.length === 1 ? (periodos[0]?.id ?? "") : "")
    const periodoNota = useMemo(() => {
        if (periodoId || !sugerido || sugerido.id !== periodoEfectivo) return null
        const status = getPeriodStatus(gradingSetup?.academicPeriods, today)
        return status.kind === "current" && status.period.id === sugerido.id ? "Es tu periodo actual" : "Hoy no estás dentro de un periodo; te sugerimos el más cercano"
    }, [periodoId, sugerido, periodoEfectivo, gradingSetup, today])
    const { data: grid, isLoading: loadingGrid } = useGradebookGrid(claseId, enPlanilla && periodoEfectivo ? periodoEfectivo : undefined)

    /** Dónde puede vivir la actividad: cada instrumento, o el eje cuando no tiene instrumentos */
    const destinos = useMemo(() => {
        const groups = (grid?.columns ?? []).filter((c) => c.type === "Group")
        const ids = new Set(groups.map((g) => g.id))
        const roots = groups.filter((g) => !g.parentId || !ids.has(g.parentId))
        return roots.flatMap((eje) => {
            const instrumentos = groups.filter((g) => g.parentId === eje.id)
            return instrumentos.length > 0
                ? instrumentos.map((i) => ({ id: i.id, label: `${eje.name} › ${i.name}` }))
                : [{ id: eje.id, label: eje.name }]
        })
    }, [grid])

    // Con un solo destino posible queda elegido; si el elegido ya no existe (cambió el periodo), se descarta
    const nodoEfectivo = destinos.some((d) => d.id === nodoId) ? nodoId : destinos.length === 1 ? (destinos[0]?.id ?? "") : ""
    const periodoNombre = periodos.find((p) => p.id === periodoEfectivo)?.name

    const errors = {
        planilla: enPlanilla && !periodoEfectivo ? "Elige el periodo" : enPlanilla && !nodoEfectivo ? "Elige el eje o instrumento" : null,
        titulo: !titulo.trim() ? "Escribe un título" : null,
        entregaOtra: tipoEntrega === "otra" && !entregaOtra.trim() ? "Describe cómo se entrega" : null,
        asignadaA: asignadaA === "especificos" && estudiantesIds.length === 0 ? "Elige al menos un estudiante" : null,
        scheduledAt: publicacion === "schedule" && !scheduledAt ? "Elige cuándo se publica" : null,
    }
    const stepHasError = (s: number) =>
        s === 0 ? !!(errors.titulo || errors.entregaOtra) : s === 2 ? !!errors.asignadaA : s === 3 ? !!errors.planilla : s === 4 ? !!errors.scheduledAt : false

    // La leyenda "Obligatorio" solo se muestra cuando el paso tiene campos obligatorios en ese momento
    const stepHasRequired = (s: number) =>
        s === 0 || (s === 2 && asignadaA === "especificos") || (s === 3 && enPlanilla) || (s === 4 && publicacion === "schedule")

    const goNext = () => {
        if (stepHasError(step)) {
            setShowErrors(true)
            return
        }
        setShowErrors(false)
        setStep((s) => Math.min(STEPS.length - 1, s + 1))
    }
    const goBack = () => {
        setShowErrors(false)
        setStep((s) => Math.max(0, s - 1))
    }
    const goTo = (target: number) => {
        // Se puede volver a pasos anteriores; para avanzar hay que completar los previos
        if (target <= step) return setStep(target)
        for (let i = step; i < target; i++) {
            if (stepHasError(i)) {
                setStep(i)
                setShowErrors(true)
                return
            }
        }
        setStep(target)
    }

    const addFiles = (list: FileList | File[]) => {
        const incoming = Array.from(list).filter((f) => f.size > 0)
        if (incoming.length) setFiles((prev) => [...prev, ...incoming])
    }

    const extensionError =
        !extHasta ? "Elige la nueva fecha" :
        fechaLimite && new Date(extHasta) <= new Date(fechaLimite) ? "Debe ser posterior a la fecha de entrega" :
        extPara === "especificos" && extIds.length === 0 ? "Elige al menos un estudiante" : null

    // Elegir uno por uno a todos los estudiantes equivale a asignar a todo el curso
    const coversAll = (ids: string[]) => students.length > 0 && students.every((st, i) => ids.includes(studentIdOf(st, i)))
    const audiencia: Destinatarios = asignadaA === "especificos" && coversAll(estudiantesIds) ? "todos" : asignadaA

    const addAmpliacion = () => {
        if (extensionError) {
            notify.warning("Falta algo en la ampliación", extensionError)
            return
        }
        setAmpliaciones((prev) => [
            ...prev,
            { id: crypto.randomUUID(), ...(extPara === "especificos" && !coversAll(extIds) ? { para: "especificos" as const, estudiantesIds: extIds } : { para: "todos" as const }), hasta: extHasta },
        ])
        setExtHasta("")
        setExtIds([])
        setExtPara("todos")
    }

    const nameOf = (id: string) => {
        const s = students.find((st, i) => studentIdOf(st, i) === id)
        return s ? `${s.apellido} ${s.nombre}` : id
    }

    const estado: EstadoTarea = editing ? editing.estado : publicacion === "draft" ? "draft" : publicacion === "schedule" ? "scheduled" : "published"

    const buildTarea = (): Tarea => {
        const now = new Date().toISOString()
        return {
            id: crypto.randomUUID(),
            nanoId: "",
            titulo: titulo.trim(),
            descripcion: descripcion.trim() || undefined,
            fechaLimite: fechaLimite ? new Date(fechaLimite).toISOString() : undefined,
            fechaPublicacion: now,
            scheduledAt: editing ? editing.scheduledAt : publicacion === "schedule" && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
            tipoEntrega,
            entregaOtra: tipoEntrega === "otra" ? entregaOtra.trim() : undefined,
            asignadaA: audiencia,
            estudiantesIds: audiencia === "especificos" ? estudiantesIds : undefined,
            adjuntos: [...existing, ...files.map((f) => ({ id: f.name, nombre: f.name, tamano: f.size })), ...repoFiles],
            permitirTardias,
            ampliaciones,
            paletteId,
            valoracionId: linked ? editing?.valoracionId : enPlanilla ? nodoEfectivo || "pendiente" : undefined,
            estado,
            claseId,
            creadoEn: now,
            modificadoEn: now,
            creadoPor: user?.publicId ?? "",
            creadoPorNombre: user?.name,
        }
    }

    const save = (applyToCopies: boolean) => {
        const failing = STEPS.findIndex((_, i) => stepHasError(i))
        if (failing >= 0) {
            setStep(failing)
            setShowErrors(true)
            return
        }
        updateTarea.mutate(
            {
                id: editing!.id,
                payload: {
                    title: titulo.trim(),
                    description: descripcion.trim() || undefined,
                    dueAtUtc: fechaLimite ? new Date(fechaLimite).toISOString() : undefined,
                    maxScore: editing!.notaMaxima,
                    submissionType: TIPO_TO_API[tipoEntrega],
                    submissionOtherDescription: tipoEntrega === "otra" ? entregaOtra.trim() : undefined,
                    allowLateSubmissions: permitirTardias,
                    assignedTo: AUDIENCIA_TO_API[audiencia],
                    studentIds: audiencia === "especificos" ? estudiantesIds : undefined,
                    paletteId,
                    // Ya vinculada: hay que reenviar el vínculo o el servidor lo quita
                    academicPeriodPublicId: !linked && enPlanilla ? periodoEfectivo : undefined,
                    gradebookParentNodeId: linked ? editing!.valoracionId : enPlanilla ? nodoEfectivo : undefined,
                },
                files,
                repositoryIds: repoFiles.map((f) => f.id),
                removedIds,
                applyToCopies,
            },
            {
                onSuccess: ({ results, attachmentsError }) => {
                    notify.success(applyToCopies ? "Guardamos la tarea y sus copias" : "Guardamos los cambios", titulo.trim(), { icon: <PencilLine className="size-5 text-primary" /> })
                    const problems = copyProblems(results)
                    if (problems) notify.warning("Algunas copias no cambiaron", problems, { duration: 15000 })
                    if (attachmentsError) notify.warning("Revisa los adjuntos", attachmentsError, { duration: 15000 })
                    onClose()
                },
                onError: (err) => notify.error("No pudimos guardar", getApiErrorMessage(err, "Inténtalo de nuevo.")),
            }
        )
    }
    // Con copias, primero se pregunta a cuáles aplicar
    const requestSave = () => (copies.length > 0 ? setAskScope(true) : save(false))

    const handleSubmit = () => {
        if (stepHasError(3) || stepHasError(4)) {
            setStep(stepHasError(3) ? 3 : 4)
            setShowErrors(true)
            return
        }
        const payload: CreateAssignmentPayload = {
            title: titulo.trim(),
            description: descripcion.trim() || undefined,
            dueAtUtc: fechaLimite ? new Date(fechaLimite).toISOString() : undefined,
            status: estado === "draft" ? "draft" : estado === "scheduled" ? "scheduled" : "published",
            scheduledAtUtc: publicacion === "schedule" && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
            submissionType: TIPO_TO_API[tipoEntrega],
            submissionOtherDescription: tipoEntrega === "otra" ? entregaOtra.trim() : undefined,
            allowLateSubmissions: permitirTardias,
            assignedTo: AUDIENCIA_TO_API[audiencia],
            studentIds: audiencia === "especificos" ? estudiantesIds : undefined,
            extensions: ampliaciones.map((a) => ({
                appliesTo: AUDIENCIA_TO_API[a.para],
                newDueAtUtc: new Date(a.hasta).toISOString(),
                studentIds: a.para === "especificos" ? a.estudiantesIds : undefined,
            })),
            paletteId,
            academicPeriodPublicId: enPlanilla ? periodoEfectivo : undefined,
            gradebookParentNodeId: enPlanilla ? nodoEfectivo : undefined,
            copiedFrom: base ? { classId: base.classId, assignmentId: base.tarea.id } : undefined,
            aiSuggestionId: propuesta?.id,
        }
        // Si la tarea es para estudiantes concretos no se copia: en otra clase no existen
        const copies = audiencia === "todos" ? copyTo : []
        createTarea.mutate(
            { payload, files, repositoryIds: repoFiles.map((f) => f.id), copyTo: copies },
            {
                onSuccess: ({ tarea, attachmentsError, failedCopies }) => {
                    const copied = copies.length - failedCopies.length
                    const also = copied > 0 ? ` · también en ${copied} ${copied === 1 ? "clase" : "clases"}` : ""
                    notify.success(estado === "draft" ? "Guardamos tu borrador" : "Creamos tu tarea", `${tarea.titulo}${also}`, { icon: <ClipboardList className="size-5 text-primary" /> })
                    if (failedCopies.length > 0) {
                        const names = otherClasses.filter((c) => failedCopies.includes(classKey(c))).map((c) => c.nombre)
                        notify.warning("No pudimos copiarla en todas las clases", `Faltó en: ${names.join(", ")}.`)
                    }
                    if (attachmentsError) {
                        notify.warning("Los adjuntos no se subieron", `La tarea se creó, pero algunos archivos no subieron: ${attachmentsError}`, { duration: 15000 })
                    }
                    onClose()
                },
                onError: (err) => {
                    const e = err as { data?: { detail?: string }; message?: string }
                    notify.error("No pudimos crear tu tarea", e?.data?.detail ?? e?.message ?? "Inténtalo de nuevo.")
                },
            }
        )
    }

    const preview = buildTarea()
    const progress = ((step + 1) / STEPS.length) * 100

    // Todo lo que va adjunto, venga de donde venga, con cómo quitarlo
    const attached = [
        ...existing.map((a) => ({ key: a.id, name: a.nombre, size: a.tamano, remove: () => setRemovedIds((ids) => [...ids, a.id]) })),
        ...files.map((f, i) => ({ key: `${f.name}-${i}`, name: f.name, size: f.size, remove: () => setFiles((prev) => prev.filter((_, idx) => idx !== i)) })),
        ...repoFiles.map((r) => ({ key: r.id, name: r.nombre, size: r.tamano, remove: () => setRepoFiles((prev) => prev.filter((x) => x.id !== r.id)) })),
    ]

    const summaries = [
        [titulo.trim() || "Sin título", TIPO_ENTREGA_LABEL[tipoEntrega], attached.length > 0 ? `${attached.length} ${attached.length === 1 ? "adjunto" : "adjuntos"}` : null].filter(Boolean).join(" · "),
        [fechaLimite ? formatDate(new Date(fechaLimite).toISOString()) : "Sin fecha de entrega", permitirTardias ? "acepta entregas tardías" : null, ampliaciones.length > 0 ? `${ampliaciones.length} ${ampliaciones.length === 1 ? "ampliación" : "ampliaciones"}` : null].filter(Boolean).join(" · "),
        audiencia === "todos" ? `Todo el curso (${students.length})` : `${estudiantesIds.length} estudiantes`,
        enPlanilla ? (destinos.find((d) => d.id === nodoEfectivo)?.label ?? "Vinculada a la planilla") : "No se vincula a la planilla",
        "",
    ]

    const panels: { title: string; body: React.ReactNode }[] = [
        {
            title: STEPS[0],
            body: (
                <div className="space-y-5">
                    {editing && copies.length > 0 && (
                        <p className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
                            Esta tarea tiene copias en {[...new Set(copies.map((c) => c.className))].join(", ")}. Al guardar eliges si cambian también.
                        </p>
                    )}
                    <Block title="Detalles">
                        {!editing && (
                            <ActivitySuggestionField
                                claseId={claseId}
                                suggestionId={propuesta?.id ?? null}
                                onGenerated={(s) => {
                                    setPropuesta({ id: s.suggestionId, antes: propuesta?.antes ?? { titulo, descripcion, publicacion } })
                                    setTitulo(s.title)
                                    setDescripcion(s.description)
                                    setPublicacion("draft")
                                }}
                                onDiscarded={() => {
                                    if (!propuesta) return
                                    setTitulo(propuesta.antes.titulo)
                                    setDescripcion(propuesta.antes.descripcion)
                                    setPublicacion(propuesta.antes.publicacion)
                                    setPropuesta(null)
                                }}
                            />
                        )}
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="hw-title">Título<Required /></Label>
                                                        <Input id="hw-title" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ej. Taller de fracciones" aria-invalid={showErrors && !!errors.titulo} autoFocus />
                                                        {showErrors && errors.titulo && <p className="text-xs text-destructive">{errors.titulo}</p>}
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="hw-desc">Instrucciones</Label>
                                                        <Textarea id="hw-desc" value={descripcion} onChange={(e) => setDescripcion(e.target.value)} rows={5} placeholder="Explica qué deben hacer (opcional)" />
                                                    </div>
                                                </Block>
                    <Block title="Entrega" hint="Qué entregan los estudiantes">
                                                    <Select value={tipoEntrega} onValueChange={(v) => setTipoEntrega(v as TipoEntrega)}>
                                                        <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                                        <SelectContent>
                                                            {(Object.keys(TIPO_ENTREGA_LABEL) as TipoEntrega[]).map((t) => (
                                                                <SelectItem key={t} value={t}>{TIPO_ENTREGA_LABEL[t]}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <p className="text-xs text-muted-foreground">{TIPO_HINT[tipoEntrega]}</p>
                                                    {tipoEntrega === "otra" && (
                                                        <div className="space-y-1.5">
                                                            <Label htmlFor="hw-other">¿Qué se entrega?<Required /></Label>
                                                            <Textarea id="hw-other" value={entregaOtra} onChange={(e) => setEntregaOtra(e.target.value)} rows={3} placeholder="Ej. Exposición oral en la próxima clase" aria-invalid={showErrors && !!errors.entregaOtra} />
                                                            {showErrors && errors.entregaOtra && <p className="text-xs text-destructive">{errors.entregaOtra}</p>}
                                                        </div>
                                                    )}
                                                </Block>
                    <Block title="Archivos adjuntos" hint="Material de apoyo para los estudiantes">
                        {/* Se puede soltar en todo el bloque, con o sin archivos ya elegidos */}
                        <div
                            onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
                            onDragLeave={() => setIsDragOver(false)}
                            onDrop={(e) => { e.preventDefault(); setIsDragOver(false); addFiles(e.dataTransfer.files) }}
                            className="space-y-2"
                        >
                            {attached.length === 0 ? (
                                <div className={cn("flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center transition-colors", isDragOver ? "border-primary bg-primary/5" : "border-border")}>
                                    <Upload className="size-5 text-muted-foreground" />
                                    <p className="text-xs text-muted-foreground">Arrastra archivos aquí o</p>
                                    <div className="flex flex-wrap justify-center gap-2">
                                        <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                                            <Paperclip className="size-4" />
                                            Desde tu computador
                                        </Button>
                                        <Button type="button" variant="outline" size="sm" onClick={() => setPicking(true)}>
                                            <Folder className="size-4" />
                                            De tu repositorio
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <ul className="divide-y divide-border rounded-lg border border-border">
                                        {attached.map((f) => (
                                            <li key={f.key} className="flex items-center gap-3 px-3 py-2 text-sm">
                                                <FileText className="size-4 shrink-0 text-muted-foreground" />
                                                <span className="min-w-0 flex-1 truncate" title={f.name}>{f.name}</span>
                                                <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(f.size)}</span>
                                                <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label={`Quitar ${f.name}`} onClick={f.remove}>
                                                    <Trash2 className="size-4" />
                                                </Button>
                                            </li>
                                        ))}
                                    </ul>
                                    <div className="flex flex-wrap gap-1">
                                        <Button type="button" variant="ghost" size="sm" className={cn("gap-1.5 text-muted-foreground", isDragOver && "bg-primary/5 text-primary")} onClick={() => fileInputRef.current?.click()}>
                                            <Plus className="size-4" />
                                            Agregar más archivos
                                        </Button>
                                        <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-muted-foreground" onClick={() => setPicking(true)}>
                                            <Folder className="size-4" />
                                            De tu repositorio
                                        </Button>
                                    </div>
                                </>
                            )}
                            <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = "" }} />
                        </div>
                    </Block>
                </div>
            ),
        },
        {
            title: STEPS[1],
            body: (
                <div className="space-y-5">
                    <Block title="Fecha de entrega" hint="Opcional. Si no la defines, la tarea queda sin fecha de entrega">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="hw-due">Fecha y hora</Label>
                                                    <DateTimePicker id="hw-due" value={fechaLimite} onChange={setFechaLimite} defaultTime="23:59" clearable />
                                                </div>
                                                <label className="flex cursor-pointer select-none items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
                                                    <div className="min-w-0">
                                                        <span className="block text-sm font-medium">Aceptar entregas tardías</span>
                                                        <span className="block text-xs text-muted-foreground">Se pueden entregar después de la fecha de entrega</span>
                                                    </div>
                                                    <Switch checked={permitirTardias} onCheckedChange={setPermitirTardias} />
                                                </label>
                                            </Block>
                    {!editing && (
                    <Block title="Ampliar plazo" hint="Opcional. Da más tiempo a todo el curso o a estudiantes específicos">
                                                <div className="grid grid-cols-1 gap-3">
                                                    <div className="space-y-1.5">
                                                        <Label>Para</Label>
                                                        <Select value={extPara} onValueChange={(v) => setExtPara(v as Destinatarios)}>
                                                            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                                            <SelectContent>
                                                                <SelectItem value="todos">Todo el curso</SelectItem>
                                                                <SelectItem value="especificos">Estudiantes específicos</SelectItem>
                                                            </SelectContent>
                                                        </Select>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label htmlFor="hw-ext">Nueva fecha</Label>
                                                        <DateTimePicker id="hw-ext" value={extHasta} onChange={setExtHasta} defaultTime="23:59" clearable />
                                                    </div>
                                                </div>
                                                {extPara === "especificos" && <StudentPicker students={students} value={extIds} onChange={setExtIds} />}
                                                <Button type="button" variant="outline" onClick={addAmpliacion}>
                                                    <Plus className="size-4" />
                                                    Agregar ampliación
                                                </Button>
                                                {ampliaciones.length > 0 && (
                                                    <ul className="divide-y divide-border rounded-lg border border-border">
                                                        {ampliaciones.map((a) => (
                                                            <li key={a.id} className="flex items-center gap-3 px-3 py-2 text-sm">
                                                                <CalendarPlus className="size-4 shrink-0 text-muted-foreground" />
                                                                <div className="min-w-0 flex-1">
                                                                    <p className="truncate font-medium">{a.para === "todos" ? "Todo el curso" : `${a.estudiantesIds?.length ?? 0} estudiantes`}</p>
                                                                    <p className="truncate text-xs text-muted-foreground">
                                                                        Hasta {formatDate(a.hasta)}
                                                                        {a.para === "especificos" && a.estudiantesIds ? ` · ${a.estudiantesIds.map(nameOf).join(", ")}` : ""}
                                                                    </p>
                                                                </div>
                                                                <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label="Quitar ampliación" onClick={() => setAmpliaciones((prev) => prev.filter((x) => x.id !== a.id))}>
                                                                    <Trash2 className="size-4" />
                                                                </Button>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </Block>
                    )}
                </div>
            ),
        },
        {
            title: STEPS[2],
            body: (
                <Block title="Asignar a" hint="Elige quiénes reciben la tarea">
                                            <Select value={asignadaA} onValueChange={(v) => setAsignadaA(v as Destinatarios)}>
                                                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="todos">Todo el curso ({students.length})</SelectItem>
                                                    <SelectItem value="especificos">Estudiantes específicos</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {asignadaA === "especificos" && (
                                                <>
                                                    <p className="text-xs font-medium">Estudiantes<Required /></p>
                                                    <StudentPicker students={students} value={estudiantesIds} onChange={setEstudiantesIds} />
                                                    {showErrors && errors.asignadaA && <p className="text-xs text-destructive">{errors.asignadaA}</p>}
                                                </>
                                            )}
                                        </Block>
            ),
        },
        {
            title: STEPS[3],
            body: linked ? (
                <Block title="Planilla de valoraciones de la clase">
                    <p className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">Esta tarea ya está en tu planilla. Su nombre se actualiza allí al guardar.</p>
                </Block>
            ) : (
                <Block title="Planilla de valoraciones de la clase" help="La actividad se crea en la planilla de valoraciones de esta clase (pestaña Valoraciones), no en una planilla general ni en la de otras clases." hint="Puedes vincular esta tarea como una actividad en tu planilla de calificaciones. Esto no es obligatorio: si no la vinculas, la tarea funciona igual, solo que no aparecerá en la planilla.">
                    <label className="flex cursor-pointer select-none items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
                        <div className="min-w-0">
                            <span className="block text-sm font-medium">Vincular a la planilla</span>
                            <span className="block text-xs text-muted-foreground">Se crea una actividad con el nombre de la tarea</span>
                        </div>
                        <Switch checked={enPlanilla} onCheckedChange={setEnPlanilla} />
                    </label>
                    {enPlanilla && (
                        <div className="space-y-4">
                            {periodos.length === 0 ? (
                                <p className="rounded-lg bg-muted/40 p-3 text-sm text-muted-foreground">
                                    Esta clase no tiene periodos abiertos, así que no se puede vincular a la planilla.
                                </p>
                            ) : (
                                <>
                                    <div className="space-y-1.5">
                                        <Label>Periodo<Required /></Label>
                                        <Select value={periodoEfectivo} onValueChange={(v) => { setPeriodoId(v); setNodoId("") }}>
                                            <SelectTrigger className="w-full"><SelectValue placeholder="Elige el periodo" /></SelectTrigger>
                                            <SelectContent>
                                                {periodos.map((p) => (
                                                    <SelectItem key={p.id} value={p.id ?? ""}>{p.name}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {periodoNota && <p className="text-xs text-muted-foreground">{periodoNota}</p>}
                                    </div>
                                    {periodoEfectivo && !loadingGrid && destinos.length === 0 ? (
                                        <div className="space-y-3 rounded-lg bg-muted/40 p-4">
                                            <div className="space-y-1">
                                                <p className="text-sm font-medium text-foreground">Primero crea la estructura de evaluación</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {periodoNombre ?? "Este periodo"} aún no tiene ejes ni instrumentos donde ubicar la actividad. Créala aquí y sigues con tu tarea.
                                                </p>
                                            </div>
                                            <Button type="button" onClick={() => setCreandoEstructura(true)}>
                                                Crear estructura
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="space-y-1.5">
                                            <Label>Eje e instrumento<Required /></Label>
                                            <Select value={nodoEfectivo} onValueChange={setNodoId} disabled={!periodoEfectivo || loadingGrid}>
                                                <SelectTrigger className="w-full"><SelectValue placeholder={loadingGrid ? "Cargando…" : "Elige dónde va la actividad"} /></SelectTrigger>
                                                <SelectContent>
                                                    {destinos.map((d) => (
                                                        <SelectItem key={d.id} value={d.id}>{d.label}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            {showErrors && errors.planilla && <p className="text-xs text-destructive">{errors.planilla}</p>}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    )}
                </Block>
            ),
        },
        {
            title: STEPS[4],
            body: (
                <div className="space-y-6">
                    <section className="space-y-3">
                        <h4 className="text-sm font-medium text-foreground">Así se verá tu tarea</h4>
                        <div className="relative">
                            <TareaCard tarea={preview} showEstado={false} preview estudiantes={students} />
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button type="button" variant="secondary" size="sm" className="absolute top-2 right-2 gap-1.5 bg-background/90 hover:bg-background" aria-label="Cambiar color de la tarjeta">
                                        <span className="size-4 rounded-full border border-border" style={{ backgroundColor: lenioPalette.find((c) => c.id === paletteId)?.hex }} />
                                        Color
                                        <ChevronDown className="size-3.5" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent align="end" className="w-auto space-y-3">
                                    <ColorPicker value={paletteId} onChange={setPaletteId} />
                                    <Button type="button" variant="outline" size="sm" onClick={() => setPaletteId(randomColor())}>
                                        <Shuffle className="size-4" />
                                        Al azar
                                    </Button>
                                </PopoverContent>
                            </Popover>
                        </div>
                    </section>

                    <section className="space-y-3">
                        <h4 className="text-sm font-medium text-foreground">Resumen</h4>
                        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 rounded-lg border border-border bg-muted/30 p-4 sm:grid-cols-2">
                            <SummaryItem label="Los estudiantes entregarán">
                                {tipoEntrega === "otra" && entregaOtra.trim() ? entregaOtra.trim() : TIPO_RESUMEN[tipoEntrega]}
                            </SummaryItem>
                            <SummaryItem label="Documentos adjuntos">
                                {attached.length === 0 ? (
                                    "Ninguno"
                                ) : (
                                    <ul className="space-y-1">
                                        {attached.map((f) => (
                                            <li key={f.key} className="flex items-center gap-1.5">
                                                <FileText className="size-3.5 shrink-0 text-muted-foreground" />
                                                <span className="min-w-0 truncate" title={f.name}>{f.name}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </SummaryItem>
                            <SummaryItem label="Fecha de entrega">{fechaLimite ? formatDate(new Date(fechaLimite).toISOString()) : "Sin fecha"}</SummaryItem>
                            <SummaryItem label="Entregas tardías">{permitirTardias ? "Se aceptan" : "No se aceptan"}</SummaryItem>
                            {ampliaciones.length > 0 && <SummaryItem label="Ampliaciones">{ampliaciones.length}</SummaryItem>}
                            <SummaryItem label="Asignada a">{audiencia === "todos" ? `Todo el curso (${students.length})` : `${estudiantesIds.length} estudiantes`}</SummaryItem>
                            <SummaryItem label="Planilla de la clase">{linked ? "Ya vinculada" : enPlanilla ? (destinos.find((d) => d.id === nodoEfectivo)?.label ?? "Sin elegir") : "No se vincula"}</SummaryItem>
                        </dl>
                    </section>

                    {!editing && (
                    <section className="space-y-3">
                        <h4 className="text-sm font-medium text-foreground">Publicación</h4>
                        <Select value={publicacion} onValueChange={(v) => setPublicacion(v as Publicacion)}>
                            <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {(Object.keys(PUBLICACION) as Publicacion[]).map((p) => (
                                    <SelectItem key={p} value={p}>{PUBLICACION[p]}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        {publicacion === "schedule" && (
                            <div className="space-y-1.5">
                                <Label htmlFor="hw-sched">Se publica el<Required /></Label>
                                <DateTimePicker id="hw-sched" value={scheduledAt} onChange={setScheduledAt} defaultTime="07:00" />
                                {showErrors && errors.scheduledAt && <p className="text-xs text-destructive">{errors.scheduledAt}</p>}
                            </div>
                        )}
                    </section>
                    )}

                    {!editing && otherClasses.length > 0 && (
                        <section className="space-y-3">
                            <div>
                                <h4 className="text-sm font-medium text-foreground">Copiar a otras clases</h4>
                                <p className="text-xs text-muted-foreground">
                                    {audiencia === "todos"
                                        ? "Opcional. Se crea igual en las que elijas. No queda vinculada a sus valoraciones: puedes hacerlo después."
                                        : "Solo se puede copiar una tarea que es para todo el curso."}
                                </p>
                            </div>
                            {audiencia === "todos" && <HomeworkCopyPicker classes={otherClasses} value={copyTo} onChange={setCopyTo} />}
                        </section>
                    )}
                </div>
            ),
        },
    ]

    const lastStep = step === STEPS.length - 1
    const ICONS = [FileText, CalendarClock, Users, BarChart3, Send]

    return (
        <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
            <DialogContent
                showGlow
                showCloseButton={false}
                onInteractOutside={(e) => e.preventDefault()}
                className="flex h-[min(46rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 select-text sm:max-w-4xl"
            >
                <DialogTitle className="sr-only">{editing ? "Editar tarea" : "Crear tarea"}</DialogTitle>

                {/* Barra lateral: marca, título y pasos */}
                <aside className="hidden w-64 shrink-0 flex-col gap-8 border-r border-border/60 bg-muted/30 p-6 md:flex">
                    <div className="flex items-center gap-2">
                        <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                        <span className="font-heading text-lg font-semibold">Lenio</span>
                    </div>
                    <div className="space-y-1.5">
                        <h2 className="font-heading text-2xl leading-tight font-medium tracking-tight">{editing ? "Editemos tu tarea" : "Creemos tu tarea"}</h2>
                        <p className="text-sm text-muted-foreground">{editing ? "Corrige lo que haga falta y guarda." : "Completa estos pasos para asignarla."}</p>
                    </div>
                    <nav aria-label="Progreso del asistente">
                        <ol className="flex flex-col">
                            {STEPS.map((label, i) => {
                                const done = i < step
                                const current = i === step
                                const Icon = ICONS[i] ?? FileText
                                return (
                                    <li key={label} className="relative">
                                        {i < STEPS.length - 1 && (
                                            <span aria-hidden className={cn("absolute top-9 -bottom-2 left-4.5 w-px -translate-x-1/2", done ? "bg-primary/40" : "bg-border")} />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => goTo(i)}
                                            aria-current={current ? "step" : undefined}
                                            className={cn("flex w-full cursor-pointer items-start gap-3 rounded-lg px-1 py-2 text-left text-sm transition-colors", current ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                                        >
                                            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors", current && "border-primary bg-primary text-primary-foreground", done && "border-primary/30 bg-primary/10 text-primary", !current && !done && "border-border bg-card")}>
                                                {done ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
                                            </span>
                                            <span className="min-w-0 pt-0.5">
                                                <span className={cn("block truncate leading-6", current && "font-medium")}>{label}</span>
                                                {done && summaries[i] && <span className="block truncate text-xs text-muted-foreground">{summaries[i]}</span>}
                                            </span>
                                        </button>
                                    </li>
                                )
                            })}
                        </ol>
                    </nav>
                </aside>

                <div className="relative flex min-w-0 flex-1 flex-col">
                    <Button type="button" variant="ghost" size="icon-sm" onClick={onClose} title="Cerrar (Esc)" className="absolute top-3 right-3 z-10 text-muted-foreground">
                        <X className="size-4" />
                        <span className="sr-only">Cerrar</span>
                    </Button>

                    {/* Progreso en pantallas pequeñas */}
                    <div className="space-y-2 border-b border-border/60 px-4 py-3 pr-14 text-sm md:hidden">
                        <p><span className="text-muted-foreground">Paso {step + 1} de {STEPS.length}</span> <span className="font-medium">{STEPS[step]}</span></p>
                        <div className="h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progress}%` }} /></div>
                    </div>

                    <main className="flex-1 overflow-x-hidden overflow-y-auto px-6 py-6 sm:px-8">
                        <div key={step} className="animate-in fade-in slide-in-from-right-4 mx-auto max-w-xl space-y-5 duration-300">
                            <div>
                                <h3 className="font-heading text-xl font-medium tracking-tight">{STEPS[step]}</h3>
                                {stepHasRequired(step) && (
                                    <p className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Obligatorio</p>
                                )}
                            </div>
                            {panels[step]?.body}
                        </div>
                    </main>

                    <footer className="flex h-16 shrink-0 items-center justify-between border-t border-border/60 bg-popover px-6 select-none">
                        <Button type="button" variant="outline" onClick={step === 0 ? onClose : goBack}>
                            <ArrowLeft className="size-4" />
                            {step === 0 ? "Cancelar" : "Volver"}
                        </Button>
                        {editing ? (
                            <div className="flex gap-2">
                                {!lastStep && (
                                    <Button type="button" variant="ghost" onClick={goNext}>
                                        Continuar
                                        <ArrowRight className="size-4" />
                                    </Button>
                                )}
                                <Button type="button" onClick={requestSave} disabled={updateTarea.isPending || loadingCopies}>
                                    Guardar
                                </Button>
                            </div>
                        ) : (
                            <>
                            {lastStep ? (
                                <Button type="button" onClick={handleSubmit} disabled={createTarea.isPending || STEPS.some((_, i) => stepHasError(i))}>
                                    {publicacion === "draft" ? "Guardar borrador" : publicacion === "schedule" ? "Programar" : "Crear tarea"}
                                </Button>
                            ) : (
                                <Button type="button" onClick={goNext} disabled={stepHasError(step)}>
                                    Continuar
                                    <ArrowRight className="size-4" />
                                </Button>
                            )}
                            </>
                        )}
                    </footer>
                </div>
            </DialogContent>
            <RepositoryPickerDialog
                open={picking}
                onOpenChange={setPicking}
                onPick={(picked) => setRepoFiles((prev) => [...prev, ...picked.filter((p) => !prev.some((x) => x.id === p.id))])}
            />
            <Dialog open={askScope} onOpenChange={setAskScope}>
                <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                    <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                        <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Tareas</span>
                        <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">¿Dónde guardamos el cambio?</DialogTitle>
                        <DialogDescription className="text-sm leading-relaxed text-muted-foreground">
                            Tiene copias en {[...new Set(copies.map((c) => c.className))].join(", ")}.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={() => { setAskScope(false); save(false) }}>Solo esta</Button>
                        <Button type="button" onClick={() => { setAskScope(false); save(true) }}>Esta y sus copias</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
            <GradingStructureWizard
                open={creandoEstructura}
                onOpenChange={setCreandoEstructura}
                classId={claseId}
                className={clase.nombre || clase.name}
                schemeId={grid?.schemeId || null}
                periodId={periodoEfectivo || null}
                periodName={periodoNombre}
                setup={gradingSetup}
            />
        </Dialog>
    )
}
