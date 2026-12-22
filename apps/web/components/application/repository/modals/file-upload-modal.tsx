"use client"

import React, { useCallback, useRef, useState } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { AlertCircle, Plus, X } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { FileTypeIcon } from "@/components/application/icons/file-type-icon"
import { useRepositoryNodeDetail, useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"
import { fileKind } from "@/lib/repository/file-kind"
import { runUploads } from "@/lib/upload-runner"
import { useModalStore } from "@/store/modal-store"

interface QueuedFile {
    id: string
    file: File
}

export const FileUploadModal: React.FC = () => {
    const { type, data, close } = useModalStore()
    const isModalOpen = type === "upload-file"
    const parentId = data?.parentId || null

    const queryClient = useQueryClient()
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const [queue, setQueue] = useState<QueuedFile[]>([])
    const { data: storage } = useRepositoryStorage()
    const { data: parentNode } = useRepositoryNodeDetail(parentId)

    const remaining = storage ? Math.max(0, storage.maxBytes - storage.usedBytes) : null
    const totalBytes = queue.reduce((sum, item) => sum + item.file.size, 0)
    const overQuota = remaining !== null && totalBytes > remaining

    const addFiles = (files: FileList | File[]) => {
        const items: QueuedFile[] = Array.from(files).map((file) => ({ id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`, file }))
        setQueue((prev) => [...prev, ...items])
    }

    const onDragOver = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(true)
    }, [])
    const onDragLeave = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
    }, [])
    const onDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault()
        setIsDragOver(false)
        if (e.dataTransfer.files.length > 0) addFiles(e.dataTransfer.files)
    }, [])

    const handleClose = () => {
        setQueue([])
        close()
    }

    // Al confirmar el modal se cierra: la subida sigue en segundo plano y el avance sale como aviso abajo al centro
    const confirm = () => {
        if (queue.length === 0 || overQuota) return
        const files = queue.map((item) => item.file)
        handleClose()
        void runUploads(
            files,
            parentId,
            queryClient,
            parentNode ? { name: parentNode.name, paletteId: parentNode.paletteId, color: parentNode.color } : null
        )
    }

    const hasFiles = queue.length > 0

    return (
        <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
            {/* Alto fijo: el modal no cambia de tamaño al agregar archivos */}
            <DialogContent className="h-[34rem] grid-cols-[minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Subir archivos</DialogTitle>
                    <DialogDescription>
                        {remaining !== null && storage
                            ? `Te quedan ${formatBytes(remaining)} de ${formatBytes(storage.maxBytes)} de espacio en tu plan.`
                            : "Elige los archivos que quieres guardar en esta carpeta."}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex min-h-0 min-w-0 flex-col gap-3">
                    <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                            if (e.target.files) addFiles(e.target.files)
                            e.target.value = ""
                        }}
                    />

                    {!hasFiles ? (
                        <button
                            type="button"
                            onDragOver={onDragOver}
                            onDragLeave={onDragLeave}
                            onDrop={onDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={cn(
                                "flex flex-1 cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center transition-colors outline-none",
                                "focus-visible:ring-2 focus-visible:ring-ring",
                                isDragOver ? "border-primary bg-primary/5" : "border-border hover:border-primary/50 hover:bg-muted/40"
                            )}
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src="/iconos-lenio/subirArchivo.png"
                                alt=""
                                className={cn("size-24 object-contain transition-transform", isDragOver && "scale-105")}
                            />
                            <span className="space-y-0.5">
                                <span className="block text-sm font-medium text-foreground">
                                    Arrastra tus archivos aquí o haz clic para elegirlos
                                </span>
                                <span className="block text-sm text-muted-foreground">Puedes subir varios a la vez.</span>
                            </span>
                        </button>
                    ) : (
                        <>
                            <div
                                className="min-h-0 flex-1 overflow-y-auto rounded-lg border border-border"
                                onDragOver={onDragOver}
                                onDragLeave={onDragLeave}
                                onDrop={onDrop}
                            >
                                <ul className="divide-y divide-border">
                                    {queue.map((item) => (
                                        <li key={item.id} className="flex items-center gap-3 px-3 py-2.5">
                                            <FileTypeIcon
                                                kind={fileKind({
                                                    type: "document",
                                                    name: item.file.name,
                                                    mimeType: item.file.type,
                                                    origin: "upload",
                                                })}
                                                size={28}
                                            />
                                            <div className="min-w-0 flex-1">
                                                <p className="truncate text-sm text-foreground" title={item.file.name}>
                                                    {item.file.name}
                                                </p>
                                                <p className="text-xs text-muted-foreground">{formatBytes(item.file.size)}</p>
                                            </div>
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="icon-sm"
                                                className="text-muted-foreground"
                                                onClick={() => setQueue((prev) => prev.filter((f) => f.id !== item.id))}
                                                aria-label={`Quitar ${item.file.name}`}
                                            >
                                                <X className="size-4" />
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {overQuota ? (
                                <Alert variant="destructive">
                                    <AlertCircle />
                                    <AlertTitle>No hay espacio suficiente</AlertTitle>
                                    <AlertDescription>
                                        Estos archivos suman {formatBytes(totalBytes)} y te quedan {formatBytes(remaining ?? 0)}. Quita algunos para
                                        continuar.
                                    </AlertDescription>
                                </Alert>
                            ) : (
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="h-10 gap-2 self-start text-sm"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <Plus className="size-4" />
                                    Agregar más
                                </Button>
                            )}
                        </>
                    )}
                </div>

                <DialogFooter className="items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground">
                        {hasFiles ? `${queue.length} ${queue.length === 1 ? "archivo" : "archivos"} · ${formatBytes(totalBytes)}` : ""}
                    </p>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={handleClose}>
                            Cancelar
                        </Button>
                        <Button type="button" onClick={confirm} disabled={!hasFiles || overQuota}>
                            {queue.length > 1 ? `Subir ${queue.length} archivos` : "Subir archivo"}
                        </Button>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
