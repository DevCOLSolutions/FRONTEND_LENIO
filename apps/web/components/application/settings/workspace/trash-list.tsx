"use client"

import { useState } from "react"
import { RotateCcw, Trash2 } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { cn } from "@workspace/ui/lib/utils"
import { TrashItemIcon } from "./trash-item-icon"
import { TRASH_KINDS, TRASH_KIND_META, trashItemLabel, countByKind, daysLeftLabel, filterTrash, isPurgeSoon, restoreNote } from "@/lib/trash"
import type { TrashItem, TrashKind } from "@/types/trash"

const dayMonth = new Intl.DateTimeFormat("es", { day: "numeric", month: "short" })

interface TrashListProps {
    items: TrashItem[]
    isLoading?: boolean
    errorMessage?: string
    /** Elemento sobre el que hay una acción en curso. */
    busyKey?: string
    onRestore: (item: TrashItem) => void
    onPurge: (item: TrashItem) => void
}

export const trashKey = (item: Pick<TrashItem, "kind" | "id">) => `${item.kind}:${item.id}`

/** La lista de lo que hay en la papelera, con filtro por tipo, tiempo restante y las acciones de cada elemento. */
export function TrashList({ items, isLoading, errorMessage, busyKey, onRestore, onPurge }: TrashListProps) {
    const [kind, setKind] = useState<TrashKind | "all">("all")
    const counts = countByKind(items)
    const visible = filterTrash(items, kind)

    if (isLoading) {
        return (
            <div className="space-y-2" aria-busy="true">
                {[0, 1, 2].map((i) => (
                    <Skeleton key={i} className="h-16 w-full rounded-lg" />
                ))}
            </div>
        )
    }

    if (errorMessage) {
        return <p className="rounded-lg border border-border bg-card px-4 py-6 text-center text-sm text-destructive">{errorMessage}</p>
    }

    if (items.length === 0) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border px-4 py-12 text-center">
                <span className="flex size-10 items-center justify-center rounded-lg border border-border text-muted-foreground">
                    <Trash2 className="size-5" />
                </span>
                <div className="space-y-1">
                    <p className="text-sm font-medium text-foreground">La papelera está vacía</p>
                    <p className="text-sm text-muted-foreground">Lo que elimines aparecerá aquí para que puedas recuperarlo.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <Tabs value={kind} onValueChange={(v) => setKind(v as TrashKind | "all")}>
                <TabsList className="h-auto flex-wrap justify-start">
                    <TabsTrigger value="all">Todo ({items.length})</TabsTrigger>
                    {TRASH_KINDS.filter((k) => counts[k] > 0).map((k) => (
                        <TabsTrigger key={k} value={k}>
                            {TRASH_KIND_META[k].plural} ({counts[k]})
                        </TabsTrigger>
                    ))}
                </TabsList>
            </Tabs>

            <ul className="space-y-2">
                {visible.map((item) => {
                    const meta = TRASH_KIND_META[item.kind]
                    const busy = busyKey === trashKey(item)
                    const soon = isPurgeSoon(item.daysRemaining)
                    const note = restoreNote(item.kind)
                    return (
                        <li key={trashKey(item)} className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3">
                            <TrashItemIcon item={item} />
                            <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex items-center gap-2">
                                    <p className="truncate text-sm font-medium text-foreground">{item.name}</p>
                                    <Badge variant="secondary">{trashItemLabel(item)}</Badge>
                                </div>
                                <p className="truncate text-xs text-muted-foreground">
                                    {[item.context, item.deletedBy?.name && `Eliminado por ${item.deletedBy.name}`, item.deletedAtUtc && dayMonth.format(new Date(item.deletedAtUtc))]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                                {note && <p className="truncate text-xs text-muted-foreground">{note}</p>}
                            </div>
                            <Badge variant={soon ? "destructive" : "outline"} className={cn("shrink-0", !soon && "text-muted-foreground")}>
                                {daysLeftLabel(item.daysRemaining)}
                            </Badge>
                            <div className="flex shrink-0 items-center gap-1">
                                <Button type="button" variant="outline" size="sm" className="gap-1.5" disabled={busy} onClick={() => onRestore(item)}>
                                    <RotateCcw className="size-3.5" />
                                    Restaurar
                                </Button>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-sm"
                                    className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                    aria-label={`Eliminar definitivamente ${item.name}`}
                                    title="Eliminar definitivamente"
                                    disabled={busy}
                                    onClick={() => onPurge(item)}
                                >
                                    <Trash2 className="size-4" />
                                </Button>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
