"use client"

import { useState } from "react"
import { ChevronRight, FileText, Folder } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useRepositoryNodes } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"

export interface RepositoryFile {
    id: string
    nombre: string
    tamano: number
    visibleParaTodos?: boolean
}

interface RepositoryPickerDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onPick: (files: RepositoryFile[]) => void
    title?: string
    description?: string
    actionLabel?: string
    /** Se elige un solo archivo. */
    single?: boolean
    /** Incluye los documentos de Lenio Lab. */
    includeLab?: boolean
}

/** Explorador mínimo del repositorio: se entra a las carpetas y solo se marcan archivos. */
export function RepositoryPickerDialog({
    open,
    onOpenChange,
    onPick,
    title = "Adjuntar un archivo",
    description = "La tarea se queda con su propia copia.",
    actionLabel = "Adjuntar",
    single = false,
    includeLab = false,
}: RepositoryPickerDialogProps) {
    const [path, setPath] = useState<{ id: string; name: string }[]>([])
    const [chosen, setChosen] = useState<RepositoryFile[]>([])
    const { data, isLoading } = useRepositoryNodes(path.at(-1)?.id ?? null, open)
    // Las carpetas primero; los documentos de Lenio Lab y las notas no son archivos que se puedan adjuntar
    const nodes = (data ?? []).filter((n) => n.type === "folder" || includeLab || (n.type === "document" && !n.documentTemplateId))
    const sorted = [...nodes].sort((a, b) => Number(b.type === "folder") - Number(a.type === "folder") || a.name.localeCompare(b.name, "es"))

    const change = (next: boolean) => {
        onOpenChange(next)
        if (!next) {
            setPath([])
            setChosen([])
        }
    }

    return (
        <Dialog open={open} onOpenChange={change}>
            <DialogContent className="gap-4 rounded-2xl bg-popover sm:max-w-lg">
                <DialogHeader className="space-y-2 px-2 pt-2 text-left">
                    <span className="w-fit rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">Repositorio</span>
                    <DialogTitle className="font-heading text-xl font-medium tracking-tight text-foreground">{title}</DialogTitle>
                    <DialogDescription className="text-sm text-muted-foreground">{description}</DialogDescription>
                </DialogHeader>

                <div className="space-y-2 px-2">
                    <nav aria-label="Ruta" className="flex flex-wrap items-center gap-1 text-sm">
                        <button type="button" className="cursor-pointer text-muted-foreground hover:text-foreground" onClick={() => setPath([])}>
                            Repositorio
                        </button>
                        {path.map((folder, i) => (
                            <span key={folder.id} className="flex items-center gap-1">
                                <ChevronRight className="size-3.5 text-muted-foreground" />
                                <button type="button" className="cursor-pointer text-muted-foreground last:text-foreground hover:text-foreground" onClick={() => setPath(path.slice(0, i + 1))}>
                                    {folder.name}
                                </button>
                            </span>
                        ))}
                    </nav>

                    {/* Alto fijo: el modal no salta al cambiar de carpeta */}
                    <div className="h-72 overflow-y-auto rounded-lg border border-border">
                        {isLoading || sorted.length === 0 ? (
                            <p className="flex h-full items-center justify-center px-6 text-center text-sm text-muted-foreground">
                                {isLoading ? "Cargando…" : "Aquí no hay archivos."}
                            </p>
                        ) : (
                            <ul className="divide-y divide-border">
                                {sorted.map((node) => (
                                    <li key={node.id}>
                                        {node.type === "folder" ? (
                                            <button
                                                type="button"
                                                onClick={() => setPath([...path, { id: node.id, name: node.name }])}
                                                className="flex w-full cursor-pointer items-center gap-3 px-3 py-2 text-left text-sm hover:bg-muted/40"
                                            >
                                                <Folder className="size-4 shrink-0 text-muted-foreground" />
                                                <span className="min-w-0 flex-1 break-words">{node.name}</span>
                                                <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                            </button>
                                        ) : (
                                            <label className="flex cursor-pointer select-none items-center gap-3 px-3 py-2 text-sm hover:bg-muted/40">
                                                <Checkbox
                                                    checked={chosen.some((f) => f.id === node.id)}
                                                    onCheckedChange={(on) =>
                                                        setChosen(on === true ? [...(single ? [] : chosen), { id: node.id, nombre: node.name, tamano: node.size ?? 0, visibleParaTodos: node.isVisibleToAll }] : chosen.filter((f) => f.id !== node.id))
                                                    }
                                                />
                                                <FileText className="size-4 shrink-0 text-muted-foreground" />
                                                <span className="min-w-0 flex-1 break-words">{node.name}</span>
                                                <span className="shrink-0 text-xs text-muted-foreground">{formatBytes(node.size ?? 0)}</span>
                                            </label>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button type="button" variant="outline" onClick={() => change(false)}>
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        disabled={chosen.length === 0}
                        onClick={() => {
                            onPick(chosen)
                            change(false)
                        }}
                    >
                        {chosen.length > 0 && !single ? `${actionLabel} ${chosen.length}` : actionLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
