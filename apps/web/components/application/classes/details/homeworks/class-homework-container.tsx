"use client"

import { useMemo, useState } from "react"
import { Clase } from "@/types/classes"
import { EstadoTarea } from "@/types/homeworks"
import { Button } from "@workspace/ui/components/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { ClipboardList, Plus, RefreshCw, Search, X } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useTareas } from "@/hooks/homeworks/use-homeworks"
import { useLocalHomeworksStore } from "@/store/local-homeworks-store"
import { NewHomeworkWizard } from "./new-homework-wizard"
import { ESTADO_LABEL, TareaCard } from "./class-homework-card"

type EstadoFilter = "all" | EstadoTarea
type SortOption = "due" | "recent" | "title"

const SORT_LABEL: Record<SortOption, string> = {
    due: "Fecha límite",
    recent: "Más recientes",
    title: "Título (A-Z)",
}

export default function ClassHomeworksContainer({ clase }: { clase: Clase }) {
    const { data, isLoading, isFetching, refetch } = useTareas(clase.id)
    const [search, setSearch] = useState("")
    const [estado, setEstado] = useState<EstadoFilter>("all")
    const [sort, setSort] = useState<SortOption>("due")

    const [showNew, setShowNew] = useState(false)
    const localTareas = useLocalHomeworksStore((s) => s.byClase[clase.id])
    const addLocal = useLocalHomeworksStore((s) => s.add)

    const all = useMemo(() => [...(localTareas ?? []), ...(data?.items ?? [])], [data, localTareas])

    const items = useMemo(() => {
        const q = search.trim().toLowerCase()
        const filtered = all.filter((t) => {
            if (estado !== "all" && t.estado !== estado) return false
            if (!q) return true
            return t.titulo.toLowerCase().includes(q) || (t.descripcion ?? "").toLowerCase().includes(q)
        })
        return [...filtered].sort((a, b) => {
            if (sort === "title") return a.titulo.localeCompare(b.titulo, "es")
            if (sort === "recent") return (b.creadoEn ?? "").localeCompare(a.creadoEn ?? "")
            // Por fecha límite: primero las más próximas; las que no tienen fecha, al final
            const da = a.fechaLimite ? new Date(a.fechaLimite).getTime() : Infinity
            const db = b.fechaLimite ? new Date(b.fechaLimite).getTime() : Infinity
            return da - db
        })
    }, [all, search, estado, sort])

    const hasFilters = search.trim() !== "" || estado !== "all"

    return (
        <div className="@container flex h-full flex-col overflow-hidden">
            {/* Una sola barra de herramientas */}
            <div className={"mb-4 flex shrink-0 flex-wrap items-center gap-3"}>
                <Button size="icon" className="size-10" title="Nueva tarea" aria-label="Nueva tarea" onClick={() => setShowNew(true)}>
                    <Plus className="size-4" />
                </Button>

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
                        {(Object.keys(ESTADO_LABEL) as EstadoTarea[]).map((e) => (
                            <SelectItem key={e} value={e}>
                                {ESTADO_LABEL[e]}s
                            </SelectItem>
                        ))}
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
            <NewHomeworkWizard key={String(showNew)} open={showNew} claseId={clase.id} onCreate={(t) => addLocal(clase.id, t)} onClose={() => setShowNew(false)} />
            {isLoading ? (
                <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-card">
                    {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-12 animate-pulse bg-muted/40" />
                    ))}
                </div>
            ) : all.length === 0 ? (
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border p-8 text-center">
                    <div className="relative">
                        <div className="flex size-20 items-center justify-center rounded-full bg-muted text-muted-foreground">
                            <ClipboardList className="size-9" />
                        </div>
                        <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
                            <Plus className="size-4" />
                        </span>
                    </div>
                    <div className="space-y-1">
                        <p className="text-sm font-medium">Aún no hay tareas</p>
                        <p className="max-w-xs text-xs text-muted-foreground">
                            Crea una tarea para asignar actividades y recibir las entregas de tus estudiantes.
                        </p>
                    </div>
                    <Button onClick={() => setShowNew(true)}>
                        <Plus className="size-4" />
                        Crear tarea
                    </Button>
                </div>
            ) : items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                    <p className="text-sm font-medium">Sin resultados</p>
                    <p className="text-xs text-muted-foreground">Ninguna tarea coincide con los filtros.</p>
                </div>
            ) : (
                <div className="min-h-0 flex-1 overflow-y-auto">
                    <div className="grid grid-cols-[repeat(auto-fill,minmax(17rem,1fr))] gap-4 pb-1">
                        {items.map((tarea) => (
                            <TareaCard key={tarea.id} tarea={tarea} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
