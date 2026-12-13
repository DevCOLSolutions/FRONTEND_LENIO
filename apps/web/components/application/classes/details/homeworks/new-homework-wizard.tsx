"use client"

import Image from "next/image"
import { useMemo, useRef, useState } from "react"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { ArrowLeft, ArrowRight, CalendarClock, CalendarPlus, Check, FileText, Paperclip, Plus, Send, Shuffle, Trash2, Upload, Users, X } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Textarea } from "@workspace/ui/components/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { formatBytes } from "@/lib/bytesFormat"
import { formatDate } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { useAuthStore } from "@/store/auth-store"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { AmpliacionTarea, EstadoTarea, Tarea, TipoEntrega } from "@/types/homeworks"
import { ColorPicker } from "../../../color-picker"
import { StudentPicker, studentIdOf } from "./homework-student-picker"
import { ESTADO_LABEL, TIPO_ENTREGA_LABEL, TareaCard } from "./class-homework-card"

type Publicacion = "now" | "schedule" | "draft"
type Destinatarios = "todos" | "especificos"

const STEPS = ["Detalles", "Fecha límite", "Asignar a", "Publicación"] as const

const TIPO_HINT: Record<TipoEntrega, string> = {
    "sin-entrega": "Los estudiantes solo leen la tarea",
    archivo: "Suben uno o más archivos",
    texto: "Responden escribiendo en la plataforma",
    "archivo-texto": "Escriben y pueden adjuntar archivos",
    cuaderno: "La hacen en su cuaderno y tú la revisas en clase",
    otra: "Tú defines cómo se entrega",
}

const PUBLICACION: Record<Publicacion, string> = {
    now: "Publicar ahora",
    schedule: "Programar publicación",
    draft: "Guardar como borrador",
}

interface NewHomeworkWizardProps {
    open: boolean
    claseId: string
    onCreate: (tarea: Tarea) => void
    /** Vuelve a la lista (al cancelar o al terminar) */
    onClose: () => void
}

/** Marca de campo obligatorio */
const Required = () => <span className="ml-0.5 text-destructive" aria-hidden>*</span>

function Block({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
    return (
        <section className="space-y-3">
            <div>
                {!(STEPS as readonly string[]).includes(title) && <h4 className="text-sm font-medium text-foreground">{title}</h4>}
                {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
            </div>
            {children}
        </section>
    )
}

function SummaryRow({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-start justify-between gap-4 py-2 text-sm">
            <dt className="shrink-0 text-muted-foreground">{label}</dt>
            <dd className="min-w-0 break-words text-right font-medium">{children}</dd>
        </div>
    )
}

export function NewHomeworkWizard({ open, claseId, onCreate, onClose }: NewHomeworkWizardProps) {
    const user = useAuthStore((s) => s.user)
    const { data } = useEstudiantes(claseId)
    const students = useMemo(() => data?.items ?? [], [data])

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const [step, setStep] = useState(0)
    const [showErrors, setShowErrors] = useState(false)

    // Paso 1
    const [titulo, setTitulo] = useState("")
    const [descripcion, setDescripcion] = useState("")
    const [files, setFiles] = useState<File[]>([])
    const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega>("archivo")
    const [entregaOtra, setEntregaOtra] = useState("")
    // Paso 2
    const [fechaLimite, setFechaLimite] = useState("")
    const [permitirTardias, setPermitirTardias] = useState(false)
    const [ampliaciones, setAmpliaciones] = useState<AmpliacionTarea[]>([])
    const [extPara, setExtPara] = useState<Destinatarios>("todos")
    const [extHasta, setExtHasta] = useState("")
    const [extIds, setExtIds] = useState<string[]>([])
    // Paso 3
    const [asignadaA, setAsignadaA] = useState<Destinatarios>("todos")
    const [estudiantesIds, setEstudiantesIds] = useState<string[]>([])
    // Paso 4
    const [publicacion, setPublicacion] = useState<Publicacion>("now")
    const [scheduledAt, setScheduledAt] = useState("")
    const randomColor = () => lenioPalette[Math.floor(Math.random() * lenioPalette.length)]?.id ?? ""
    const [paletteId, setPaletteId] = useState<string>(randomColor)

    const errors = {
        titulo: !titulo.trim() ? "Escribe un título" : null,
        entregaOtra: tipoEntrega === "otra" && !entregaOtra.trim() ? "Describe cómo se entrega" : null,
        asignadaA: asignadaA === "especificos" && estudiantesIds.length === 0 ? "Elige al menos un estudiante" : null,
        scheduledAt: publicacion === "schedule" && !scheduledAt ? "Elige cuándo se publica" : null,
    }
    const stepHasError = (s: number) =>
        s === 0 ? !!(errors.titulo || errors.entregaOtra) : s === 2 ? !!errors.asignadaA : s === 3 ? !!errors.scheduledAt : false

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
        fechaLimite && new Date(extHasta) <= new Date(fechaLimite) ? "Debe ser posterior a la fecha límite" :
        extPara === "especificos" && extIds.length === 0 ? "Elige al menos un estudiante" : null

    const addAmpliacion = () => {
        if (extensionError) {
            sileo.error({ title: "Ampliación incompleta", description: extensionError })
            return
        }
        setAmpliaciones((prev) => [
            ...prev,
            { id: crypto.randomUUID(), para: extPara, estudiantesIds: extPara === "especificos" ? extIds : undefined, hasta: extHasta },
        ])
        setExtHasta("")
        setExtIds([])
        setExtPara("todos")
    }

    const nameOf = (id: string) => {
        const s = students.find((st, i) => studentIdOf(st, i) === id)
        return s ? `${s.apellido} ${s.nombre}` : id
    }

    const estado: EstadoTarea = publicacion === "draft" ? "draft" : publicacion === "schedule" ? "scheduled" : "published"

    const buildTarea = (): Tarea => {
        const now = new Date().toISOString()
        return {
            id: crypto.randomUUID(),
            nanoId: "",
            titulo: titulo.trim(),
            descripcion: descripcion.trim() || undefined,
            fechaLimite: fechaLimite ? new Date(fechaLimite).toISOString() : undefined,
            fechaPublicacion: now,
            scheduledAt: publicacion === "schedule" && scheduledAt ? new Date(scheduledAt).toISOString() : undefined,
            tipoEntrega,
            entregaOtra: tipoEntrega === "otra" ? entregaOtra.trim() : undefined,
            asignadaA,
            estudiantesIds: asignadaA === "especificos" ? estudiantesIds : undefined,
            adjuntos: files.map((f) => ({ id: crypto.randomUUID(), nombre: f.name, tamano: f.size })),
            permitirTardias,
            ampliaciones,
            paletteId,
            estado,
            claseId,
            creadoEn: now,
            modificadoEn: now,
            creadoPor: user?.publicId ?? "",
            creadoPorNombre: user?.name,
        }
    }

    const handleSubmit = () => {
        if (stepHasError(3)) {
            setShowErrors(true)
            return
        }
        const tarea = buildTarea()
        onCreate(tarea)
        sileo.success({ title: estado === "draft" ? "Borrador guardado" : "Tarea creada", description: tarea.titulo })
        onClose()
    }

    const preview = buildTarea()
    const progress = ((step + 1) / STEPS.length) * 100

    const summaries = [
        [titulo.trim() || "Sin título", TIPO_ENTREGA_LABEL[tipoEntrega], files.length > 0 ? `${files.length} ${files.length === 1 ? "adjunto" : "adjuntos"}` : null].filter(Boolean).join(" · "),
        [fechaLimite ? formatDate(new Date(fechaLimite).toISOString()) : "Sin fecha límite", permitirTardias ? "acepta entregas tardías" : null, ampliaciones.length > 0 ? `${ampliaciones.length} ${ampliaciones.length === 1 ? "ampliación" : "ampliaciones"}` : null].filter(Boolean).join(" · "),
        asignadaA === "todos" ? `Todo el curso (${students.length})` : `${estudiantesIds.length} estudiantes`,
        "",
    ]

    const panels: { title: string; body: React.ReactNode }[] = [
        {
            title: STEPS[0],
            body: (
                <div className="space-y-5">
                    <Block title="Detalles">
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
                                                <div
                                                    onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
                                                    onDragLeave={() => setIsDragOver(false)}
                                                    onDrop={(e) => { e.preventDefault(); setIsDragOver(false); addFiles(e.dataTransfer.files) }}
                                                    className={cn("flex flex-col items-center gap-2 rounded-lg border border-dashed p-6 text-center transition-colors", isDragOver ? "border-primary bg-primary/5" : "border-border")}
                                                >
                                                    <Upload className="size-5 text-muted-foreground" />
                                                    <p className="text-xs text-muted-foreground">Arrastra archivos aquí o</p>
                                                    <Button type="button" variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                                                        <Paperclip className="size-4" />
                                                        Elegir archivos
                                                    </Button>
                                                    <input ref={fileInputRef} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = "" }} />
                                                </div>
                                                {files.length > 0 && (
                                                    <ul className="divide-y divide-border rounded-lg border border-border">
                                                        {files.map((f, i) => (
                                                            <li key={`${f.name}-${i}`} className="flex items-center gap-3 px-3 py-2 text-sm">
                                                                <FileText className="size-4 shrink-0 text-muted-foreground" />
                                                                <span className="min-w-0 flex-1 truncate">{f.name}</span>
                                                                <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(f.size)}</span>
                                                                <Button type="button" variant="ghost" size="icon" className="size-8 shrink-0" aria-label={`Quitar ${f.name}`} onClick={() => setFiles((prev) => prev.filter((_, idx) => idx !== i))}>
                                                                    <Trash2 className="size-4" />
                                                                </Button>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </Block>
                </div>
            ),
        },
        {
            title: STEPS[1],
            body: (
                <div className="space-y-5">
                    <Block title="Fecha límite" hint="Opcional. Si no la defines, la tarea queda sin fecha de entrega">
                                                <div className="space-y-1.5">
                                                    <Label htmlFor="hw-due">Fecha y hora</Label>
                                                    <Input id="hw-due" type="datetime-local" value={fechaLimite} onChange={(e) => setFechaLimite(e.target.value)} />
                                                </div>
                                                <label className="flex cursor-pointer select-none items-center justify-between gap-3 rounded-lg border border-border bg-muted/30 p-3">
                                                    <div className="min-w-0">
                                                        <span className="block text-sm font-medium">Aceptar entregas tardías</span>
                                                        <span className="block text-xs text-muted-foreground">Se pueden entregar después de la fecha límite</span>
                                                    </div>
                                                    <Switch checked={permitirTardias} onCheckedChange={setPermitirTardias} />
                                                </label>
                                            </Block>
                    <Block title="Ampliar plazo" hint="Opcional. Da más tiempo a todo el curso o a estudiantes específicos">
                                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                                                        <Input id="hw-ext" type="datetime-local" value={extHasta} onChange={(e) => setExtHasta(e.target.value)} />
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
            body: (
                <div className="space-y-5">
                    <Block title="Publicación">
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
                                                            <Input id="hw-sched" type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} aria-invalid={showErrors && !!errors.scheduledAt} />
                                                            {showErrors && errors.scheduledAt && <p className="text-xs text-destructive">{errors.scheduledAt}</p>}
                                                        </div>
                                                    )}
                                                </Block>
                    <Block title="Color de la tarjeta" hint="Elige uno o deja el que salió al azar">
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <ColorPicker value={paletteId} onChange={setPaletteId} />
                                                        <Button type="button" variant="outline" size="sm" onClick={() => setPaletteId(randomColor())}>
                                                            <Shuffle className="size-4" />
                                                            Al azar
                                                        </Button>
                                                    </div>
                                                </Block>
                    <div className="space-y-2">
                        <h3 className="text-sm font-medium">Así se verá</h3>
                        <TareaCard tarea={preview} preview />
                    </div>
                    <Block title="Resumen">
                                                    <dl className="divide-y divide-border">
                                                        <SummaryRow label="Entrega">
                                                            {TIPO_ENTREGA_LABEL[tipoEntrega]}
                                                            {tipoEntrega === "otra" && entregaOtra.trim() ? ` · ${entregaOtra.trim()}` : ""}
                                                        </SummaryRow>
                                                        <SummaryRow label="Adjuntos">{files.length === 0 ? "Ninguno" : `${files.length} ${files.length === 1 ? "archivo" : "archivos"}`}</SummaryRow>
                                                        <SummaryRow label="Fecha límite">{fechaLimite ? formatDate(new Date(fechaLimite).toISOString()) : "Sin fecha"}</SummaryRow>
                                                        <SummaryRow label="Entregas tardías">{permitirTardias ? "Se aceptan" : "No se aceptan"}</SummaryRow>
                                                        {ampliaciones.length > 0 && <SummaryRow label="Ampliaciones">{ampliaciones.length}</SummaryRow>}
                                                        <SummaryRow label="Asignada a">{asignadaA === "todos" ? `Todo el curso (${students.length})` : `${estudiantesIds.length} estudiantes`}</SummaryRow>
                                                        <SummaryRow label="Estado">{ESTADO_LABEL[estado]}</SummaryRow>
                                                    </dl>
                                                </Block>
                </div>
            ),
        },
    ]

    const lastStep = step === STEPS.length - 1
    const ICONS = [FileText, CalendarClock, Users, Send]

    return (
        <Dialog open={open} onOpenChange={(o) => { if (!o) onClose() }}>
            <DialogContent
                showCloseButton={false}
                onInteractOutside={(e) => e.preventDefault()}
                className="flex h-[min(46rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 select-text sm:max-w-4xl"
            >
                <DialogTitle className="sr-only">Crear tarea</DialogTitle>

                {/* Barra lateral: marca, título y pasos */}
                <aside className="hidden w-64 shrink-0 flex-col gap-8 border-r border-border/60 bg-muted/30 p-6 md:flex">
                    <div className="flex items-center gap-2">
                        <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
                        <span className="font-heading text-lg font-semibold">Lenio</span>
                    </div>
                    <div className="space-y-1.5">
                        <h2 className="font-heading text-2xl leading-tight font-medium tracking-tight">Creemos tu tarea</h2>
                        <p className="text-sm text-muted-foreground">Completa estos pasos para asignarla.</p>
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
                                            <span aria-hidden className={cn("absolute top-9 bottom-0 left-4.5 w-px -translate-x-1/2", done ? "bg-primary/40" : "bg-border")} />
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => goTo(i)}
                                            aria-current={current ? "step" : undefined}
                                            className={cn("flex w-full cursor-pointer items-center gap-3 rounded-lg px-1 py-2 text-left text-sm transition-colors", current ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
                                        >
                                            <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors", current && "border-primary bg-primary text-primary-foreground", done && "border-primary/30 bg-primary/10 text-primary", !current && !done && "border-border bg-card")}>
                                                {done ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
                                            </span>
                                            <span className="min-w-0">
                                                <span className={cn("block truncate", current && "font-medium")}>{label}</span>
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
                                <p className="text-xs text-muted-foreground"><span className="text-destructive">*</span> Obligatorio</p>
                            </div>
                            {panels[step]?.body}
                        </div>
                    </main>

                    <footer className="flex h-16 shrink-0 items-center justify-between border-t border-border/60 bg-popover px-6 select-none">
                        <Button type="button" variant="outline" onClick={step === 0 ? onClose : goBack}>
                            <ArrowLeft className="size-4" />
                            {step === 0 ? "Cancelar" : "Volver"}
                        </Button>
                        {lastStep ? (
                            <Button type="button" onClick={handleSubmit}>
                                {publicacion === "draft" ? "Guardar borrador" : publicacion === "schedule" ? "Programar" : "Crear tarea"}
                            </Button>
                        ) : (
                            <Button type="button" onClick={goNext}>
                                Continuar
                                <ArrowRight className="size-4" />
                            </Button>
                        )}
                    </footer>
                </div>
            </DialogContent>
        </Dialog>
    )
}
