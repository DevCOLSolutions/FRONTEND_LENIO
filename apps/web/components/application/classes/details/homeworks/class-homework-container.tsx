"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useMemo, useState } from "react"
import { Clase } from "@/types/classes"
import { EstadoTarea, Tarea } from "@/types/homeworks"
import { Button } from "@workspace/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Copy, FilePlus2, Plus, RefreshCw, Search, X, CheckCircle2, RotateCcw, Trash2 } from "lucide-react"
import { notify } from "@/store/alert-store"
import { cn } from "@workspace/ui/lib/utils"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { useClases } from "@/hooks/classes/use-clases"
import { CopyFromClassDialog, type TareaBase } from "./copy-from-class-dialog"
import { useDeleteTarea, usePurgeTarea, useRestoreTarea, useTareaAction, useTareas, type TareaAction } from "@/hooks/homeworks/use-homeworks"
import { ListEmptyState } from "@/components/application/layouts"
import { ShredderIcon } from "@/components/application/icons/shredder-icon"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { canManageAcademicYears } from "@/lib/academic/year-actions"
import { useWorkspaceStore } from "@/store/workspace-store"
import { SchedulePublishForm } from "./schedule-publish-form"
import { NewHomeworkWizard } from "./new-homework-wizard"
import { useEstudiantes } from "@/hooks/classes/use-students"
import { TareaCard, type TareaCardAction } from "./class-homework-card"

type EstadoFilter = "all" | "trash" | EstadoTarea
type SortOption = "due" | "recent" | "title"

const ESTADO_FILTER_LABEL: Record<EstadoTarea, string> = {
    draft: "Borradores",
    scheduled: "Programadas",
    published: "Publicadas",
    closed: "Cerradas",
    archived: "Archivadas",
}

const SORT_LABEL: Record<SortOption, string> = {
    due: "Fecha de entrega",
    recent: "Más recientes",
    title: "Título (A-Z)",
}

export default function ClassHomeworksContainer({ clase }: { clase: Clase }) {
    const [estado, setEstado] = useState<EstadoFilter>("all")
    const hasGeneralTrash = canManageAcademicYears(useWorkspaceStore((s) => s.active?.myRole))
    const enPapelera = estado === "trash"
    const { data, isLoading, isFetching, refetch } = useTareas(clase.id, { deleted: enPapelera })
    const restoreTarea = useRestoreTarea(clase.id)
    const purgeTarea = usePurgeTarea(clase.id)
    const runAction = useTareaAction(clase.id)
    const deleteTarea = useDeleteTarea(clase.id)
    const [toTrash, setToTrash] = useState<Tarea | null>(null)
    const [toPurge, setToPurge] = useState<Tarea | null>(null)
    const { data: studentsData } = useEstudiantes(clase.id)
    const students = studentsData?.items ?? []
    const [toSchedule, setToSchedule] = useState<Tarea | null>(null)
    const [search, setSearch] = useState("")
    const [sort, setSort] = useState<SortOption>("due")

    const [showNew, setShowNew] = useState(false)
    const [copying, setCopying] = useState(false)
    const [base, setBase] = useState<TareaBase | null>(null)
    const { data: clasesData } = useClases()
    const otherClasses = (clasesData?.items ?? []).filter((c) => !c.isArchived && c.id !== clase.id && c.nanoId !== clase.id)
    const [editing, setEditing] = useState<Tarea | null>(null)
    const openBlank = () => {
        setEditing(null)
        setBase(null)
        setShowNew(true)
    }
    const all = useMemo(() => data ?? [], [data])

    const errorMessage = (err: unknown, fallback: string) =>
        (err as { data?: { detail?: string }; message?: string })?.data?.detail ?? (err as { message?: string })?.message ?? fallback

    const changeState = (tarea: Tarea, action: TareaAction, doneTitle: string) =>
        runAction.mutate(
            { id: tarea.id, action },
            {
                onSuccess: () => notify.success(doneTitle, tarea.titulo, { icon: <CheckCircle2 className="size-5 text-primary" /> }),
                onError: (err) => notify.error("No pudimos hacerlo", errorMessage(err, "Inténtalo de nuevo.")),
            }
        )

    const actionsOf = (tarea: Tarea): TareaCardAction[] => {
        if (enPapelera) {
            return [
                { label: "Restaurar", onSelect: () => restore(tarea) },
                { label: "Eliminar definitivamente", destructive: true, onSelect: () => setToPurge(tarea) },
            ]
        }
        const trash: TareaCardAction = { label: "Mover a la papelera", destructive: true, onSelect: () => setToTrash(tarea) }
        const edit: TareaCardAction[] = ["draft", "scheduled", "published"].includes(tarea.estado)
            ? [{ label: "Editar", onSelect: () => { setBase(null); setEditing(tarea); setShowNew(true) } }]
            : []
        const base = [...edit, ...baseActionsOf(tarea)]
        // Un borrador, además, puede eliminarse de forma definitiva sin pasar por la papelera
        return tarea.estado === "draft"
            ? [...base, trash, { label: "Eliminar definitivamente", destructive: true, onSelect: () => setToPurge(tarea) }]
            : [...base, trash]
    }

    const baseActionsOf = (tarea: Tarea): TareaCardAction[] => {
        switch (tarea.estado) {
            case "draft":
                return [
                    { label: "Publicar", onSelect: () => changeState(tarea, "publish", "Tarea publicada") },
                    { label: "Programar publicación", onSelect: () => setToSchedule(tarea) },
                ]
            case "scheduled":
                return [
                    { label: "Cambiar fecha de publicación", onSelect: () => setToSchedule(tarea) },
                    { label: "Publicar ahora", onSelect: () => changeState(tarea, "publish", "Tarea publicada") },
                    { label: "Volver a borrador", onSelect: () => changeState(tarea, "unschedule", "La tarea volvió a borrador") },
                ]
            case "published":
                return [{ label: "Cerrar entregas", onSelect: () => changeState(tarea, "close", "Entregas cerradas") }]
            case "closed":
                return [
                    { label: "Reabrir entregas", onSelect: () => changeState(tarea, "reopen", "Entregas reabiertas") },
                    { label: "Archivar", onSelect: () => changeState(tarea, "archive", "Tarea archivada") },
                ]
            default:
                return []
        }
    }

    const restore = (tarea: Tarea) =>
        restoreTarea.mutate(tarea.id, {
            onSuccess: () => notify.success("Recuperamos tu tarea", tarea.titulo, { icon: <RotateCcw className="size-5 text-primary" /> }),
            onError: (err) => notify.error("No pudimos recuperarla", errorMessage(err, "Inténtalo de nuevo.")),
        })

    const confirmTrash = () => {
        if (!toTrash) return
        deleteTarea.mutate(toTrash.id, {
            onSuccess: () => {
                notify.success("La llevamos a la papelera", toTrash.titulo, { icon: <Trash2 className="size-5 text-muted-foreground" /> })
                setToTrash(null)
            },
            onError: (err) => notify.error("No pudimos eliminarla", errorMessage(err, "Inténtalo de nuevo.")),
        })
    }

    const confirmPurge = () => {
        if (!toPurge) return
        purgeTarea.mutate(toPurge.id, {
            onSuccess: () => {
                notify.success("Eliminamos tu tarea", toPurge.titulo, { icon: <Trash2 className="size-5 text-muted-foreground" /> })
                setToPurge(null)
            },
            onError: (err) => notify.error("No pudimos eliminarla", errorMessage(err, "Inténtalo de nuevo.")),
        })
    }

    const items = useMemo(() => {
        const q = search.trim().toLowerCase()
        const filtered = all.filter((t) => {
            if (estado !== "all" && !enPapelera && t.estado !== estado) return false
            if (!q) return true
            return t.titulo.toLowerCase().includes(q) || (t.descripcion ?? "").toLowerCase().includes(q)
        })
        return [...filtered].sort((a, b) => {
            if (sort === "title") return a.titulo.localeCompare(b.titulo, "es")
            if (sort === "recent") return (b.creadoEn ?? "").localeCompare(a.creadoEn ?? "")
            // Por fecha de entrega: primero las más próximas; las que no tienen fecha, al final
            const da = a.fechaLimite ? new Date(a.fechaLimite).getTime() : Infinity
            const db = b.fechaLimite ? new Date(b.fechaLimite).getTime() : Infinity
            return da - db
        })
    }, [all, search, estado, enPapelera, sort])

    const hasFilters = search.trim() !== "" || estado !== "all"

    return (
        <div className="@container flex h-full flex-col overflow-hidden">
            {/* Una sola barra de herramientas */}
            <div className={"mb-4 flex shrink-0 flex-wrap items-center gap-3"}>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button size="icon" className="size-10" title="Nueva tarea" aria-label="Nueva tarea">
                            <Plus className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-56">
                        <DropdownMenuItem onSelect={openBlank}>
                            <FilePlus2 className="size-4" />
                            Tarea en blanco
                        </DropdownMenuItem>
                        <DropdownMenuItem disabled={otherClasses.length === 0} onSelect={() => setCopying(true)}>
                            <Copy className="size-4" />
                            Copiar de otra clase
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>

                <InputGroup className="min-w-40 max-w-64 flex-1">
                    <InputGroupInput placeholder="Buscar" value={search} onChange={(e) => setSearch(e.target.value)} />
                    <InputGroupAddon>
                        <Search className="size-4" />
                    </InputGroupAddon>
                    {search && (
                        <InputGroupAddon align="inline-end">
                            <button type="button" onClick={() => setSearch("")} aria-label="Limpiar búsqueda" className="cursor-pointer text-muted-foreground hover:text-foreground">
                                <X className="size-4" />
                            </button>
                        </InputGroupAddon>
                    )}
                </InputGroup>

                <Select value={estado} onValueChange={(v) => setEstado(v as EstadoFilter)}>
                    <SelectTrigger className="w-auto min-w-40">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">Todas las tareas</SelectItem>
                        {(Object.keys(ESTADO_FILTER_LABEL) as EstadoTarea[]).map((e) => (
                            <SelectItem key={e} value={e}>
                                {ESTADO_FILTER_LABEL[e]}
                            </SelectItem>
                        ))}
                        {/* Propietario y administradores restauran desde la papelera general */}
                        {!hasGeneralTrash && <SelectItem value="trash">Papelera</SelectItem>}
                    </SelectContent>
                </Select>

                <Select value={sort} onValueChange={(v) => setSort(v as SortOption)}>
                    <SelectTrigger className="w-auto min-w-40">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        {(Object.keys(SORT_LABEL) as SortOption[]).map((s) => (
                            <SelectItem key={s} value={s}>
                                {SORT_LABEL[s]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {hasFilters && (
                    <Button variant="ghost" className="h-10" onClick={() => { setSearch(""); setEstado("all") }}>
                        Limpiar
                    </Button>
                )}

                <div className="ml-auto flex items-center gap-3">
                    <span className="hidden text-sm text-muted-foreground @3xl:inline">
                        {items.length} {items.length === 1 ? "tarea" : "tareas"}
                    </span>
                    <Button variant="outline" size="icon" className="size-10" title="Actualizar" aria-label="Actualizar" onClick={() => refetch()}>
                        <RefreshCw className={cn("size-4", isFetching && "animate-spin")} />
                    </Button>
                </div>
            </div>

            {/* Contenido: al pulsar "+" la lista (o el estado vacío) se convierte en el formulario */}
            <NewHomeworkWizard key={`${showNew}-${editing?.id ?? ""}`} open={showNew} claseId={clase.id} clase={clase} base={base} editing={editing} onClose={() => setShowNew(false)} />
            <CopyFromClassDialog
                open={copying}
                onOpenChange={setCopying}
                classes={otherClasses}
                onCopy={(copied) => {
                    setEditing(null)
                    setBase(copied)
                    setShowNew(true)
                }}
            />
            {isLoading ? (
                <LenioLoader area="homeworks" />
            ) : enPapelera && all.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                    <p className="text-sm font-medium">La papelera está vacía</p>
                    <p className="text-xs text-muted-foreground">Las tareas que elimines aparecerán aquí hasta que se borren definitivamente.</p>
                </div>
            ) : all.length === 0 ? (
                <ListEmptyState
                    illustration={<ShredderIcon />}
                    title="Aún no hay tareas"
                    description="Crea una tarea para asignar actividades y recibir las entregas de tus estudiantes."
                    action={
                        <Button className="h-10 px-5 text-sm" onClick={openBlank}>
                            Crear tarea
                        </Button>
                    }
                />
            ) : items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                    <p className="text-sm font-medium">Sin resultados</p>
                    <p className="text-xs text-muted-foreground">Ninguna tarea coincide con los filtros.</p>
                </div>
            ) : (
                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-4 pt-1 pb-1">
                        {items.map((tarea) => (
                            <TareaCard key={tarea.id} tarea={tarea} actions={actionsOf(tarea)} estudiantes={students} />
                        ))}
                    </div>
                </div>
            )}

            {toSchedule && <SchedulePublishForm claseId={clase.id} tarea={toSchedule} onDone={() => setToSchedule(null)} />}

            <Dialog open={!!toTrash} onOpenChange={(o) => { if (!o) setToTrash(null) }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Mover a la papelera</DialogTitle>
                        <DialogDescription>
                            «{toTrash?.titulo}» dejará de verse para tus estudiantes{toTrash?.valoracionId ? " y en tu planilla de valoraciones" : ""}, pero podrás restaurarla desde la papelera con sus entregas y calificaciones antes de que se elimine definitivamente.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setToTrash(null)}>Cancelar</Button>
                        <Button variant="destructive" onClick={confirmTrash} disabled={deleteTarea.isPending}>Mover a la papelera</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={!!toPurge} onOpenChange={(o) => { if (!o) setToPurge(null) }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Eliminar definitivamente</DialogTitle>
                        <DialogDescription>
                            «{toPurge?.titulo}» se eliminará de forma permanente junto con sus adjuntos
                            {toPurge?.valoracionId ? " y su actividad en la planilla de valoraciones" : ""}
                            {toPurge?.entregas ? `, ${toPurge.entregas} ${toPurge.entregas === 1 ? "entrega" : "entregas"}` : ""}
                            {toPurge?.calificadas ? ` y ${toPurge.calificadas} ${toPurge.calificadas === 1 ? "calificación" : "calificaciones"}` : ""}. Esta acción no se puede deshacer.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setToPurge(null)}>Cancelar</Button>
                        <Button variant="destructive" onClick={confirmPurge} disabled={purgeTarea.isPending}>Eliminar definitivamente</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
