"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"
import { Loader2, Paperclip } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { useTareas } from "@/hooks/homeworks/use-homeworks"
import { apiClient, ENDPOINTS } from "@/lib/api"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { lenioPalette } from "@/lib/palette"
import { notify } from "@/store/alert-store"
import type { Clase } from "@/types/classes"
import type { Tarea } from "@/types/homeworks"
import { classKey } from "./homework-copy-picker"

/** De qué tarea parte una nueva: su información y sus archivos ya descargados. */
export interface TareaBase {
    tarea: Tarea
    files: File[]
    /** Clase de la que viene, para dejarlas conectadas */
    classId: string
}

interface CopyFromClassDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classes: Clase[]
    onCopy: (base: TareaBase) => void
}

export function CopyFromClassDialog({ open, onOpenChange, classes, onCopy }: CopyFromClassDialogProps) {
    const [classId, setClassId] = useState("")
    const [tareaId, setTareaId] = useState("")
    const { data, isLoading } = useTareas(classId)
    const tareas = classId ? (data ?? []) : []
    const chosen = tareas.find((t) => t.id === tareaId)

    const change = (next: boolean) => {
        onOpenChange(next)
        if (!next) {
            setClassId("")
            setTareaId("")
        }
    }

    // Los archivos se descargan para volver a subirlos con la tarea nueva
    const prepare = useMutation({
        mutationFn: async (tarea: Tarea): Promise<TareaBase> => {
            const files = await Promise.all(
                (tarea.adjuntos ?? []).map(async (a) => {
                    const blob = await apiClient.blob(`${ENDPOINTS.classes.assignments(classId)}/${tarea.id}/attachments/${a.id}`)
                    return new File([blob], a.nombre, { type: blob.type })
                })
            )
            return { tarea, files, classId }
        },
        onSuccess: (base) => {
            change(false)
            onCopy(base)
        },
        onError: (err) => notify.error("No pudimos copiar la tarea", getApiErrorMessage(err, "Inténtalo otra vez en un momento.")),
    })

    return (
        <Dialog open={open} onOpenChange={(next) => !prepare.isPending && change(next)}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-md">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Tareas</span>
                    <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">Copiar de otra clase</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">
                        Se copian el título, las instrucciones, la forma de entrega, las fechas y los archivos. No queda vinculada a tus valoraciones: puedes hacerlo después.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-3 px-2">
                    <Select
                        value={classId}
                        onValueChange={(v) => {
                            setClassId(v)
                            setTareaId("")
                        }}
                    >
                        <SelectTrigger className="w-full" aria-label="Clase">
                            <SelectValue placeholder="Elige una clase" />
                        </SelectTrigger>
                        <SelectContent>
                            {classes.map((c) => (
                                <SelectItem key={classKey(c)} value={classKey(c)}>
                                    <span
                                        className="flex size-5 shrink-0 items-center justify-center rounded-md text-white [&_*]:!text-white"
                                        style={{ backgroundColor: lenioPalette.find((p) => p.id === c.paletteId || p.hex === c.colorHex)?.hex ?? c.colorHex ?? lenioPalette[0]?.hex }}
                                        aria-hidden="true"
                                    >
                                        <WorkspaceIcon iconId={c.iconId} size={12} />
                                    </span>
                                    {c.nombre}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>

                    {/* Alto fijo: el modal no salta al elegir la clase */}
                    <div className="h-56 overflow-y-auto rounded-lg border border-border">
                        {!classId || isLoading || tareas.length === 0 ? (
                            <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
                                {!classId ? "Aquí verás sus tareas." : isLoading ? "Cargando tareas…" : "Esa clase aún no tiene tareas."}
                            </p>
                        ) : (
                            <ul className="divide-y divide-border" role="radiogroup" aria-label="Tarea">
                                {tareas.map((t) => (
                                    <li key={t.id}>
                                        <button
                                            type="button"
                                            role="radio"
                                            aria-checked={t.id === tareaId}
                                            onClick={() => setTareaId(t.id)}
                                            className={cn("block w-full cursor-pointer px-3 py-2 text-left hover:bg-muted/40", t.id === tareaId && "bg-primary/10 hover:bg-primary/10")}
                                        >
                                            <span className="block break-words text-sm font-medium text-foreground">{t.titulo}</span>
                                            <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                                {formatDate(t.creadoEn)}
                                                {!!t.adjuntos?.length && (
                                                    <span className="flex items-center gap-1">
                                                        <Paperclip className="size-3" />
                                                        {t.adjuntos.length}
                                                    </span>
                                                )}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" disabled={prepare.isPending} onClick={() => change(false)}>
                        Cancelar
                    </Button>
                    <Button type="button" disabled={!chosen || prepare.isPending} onClick={() => chosen && prepare.mutate(chosen)}>
                        {prepare.isPending && <Loader2 className="size-4 animate-spin" />}
                        Continuar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
