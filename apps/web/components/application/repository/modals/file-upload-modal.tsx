"use client"

import React, { useCallback, useMemo, useRef, useState } from "react"
import { AlertCircle, Check, Plus, RotateCw, X } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@workspace/ui/components/alert"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { FileTypeIcon } from "@/components/application/icons/file-type-icon"
import { useFileUpload } from "@/hooks/repository/use-file-upload"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"
import { fileKind } from "@/lib/repository/file-kind"
import { useModalStore } from "@/store/modal-store"

interface UploadFileItem {
    id: string
    file: File
    progress: number
    status: "queued" | "uploading" | "completed" | "error"
    errorMessage?: string
}

export const FileUploadModal: React.FC = () => {
    const { type, data, close } = useModalStore()
    const isModalOpen = type === "upload-file"
    const parentId = data?.parentId || null

    const fileInputRef = useRef<HTMLInputElement>(null)
    const [isDragOver, setIsDragOver] = useState(false)
    const [queue, setQueue] = useState<UploadFileItem[]>([])
    const [isUploading, setIsUploading] = useState(false)

    // El modal ya muestra el estado de cada archivo: la subida no lanza avisos aparte
    const uploadMutation = useFileUpload({ silent: true })
    const { data: storage } = useRepositoryStorage()

    const remaining = storage ? Math.max(0, storage.maxBytes - storage.usedBytes) : null
    const pending = queue.filter((item) => item.status === "queued" || item.status === "error")
    const pendingBytes = pending.reduce((sum, item) => sum + item.file.size, 0)
    const overQuota = remaining !== null && pendingBytes > remaining

    const doneCount = queue.filter((item) => item.status === "completed").length
    const allCompleted = queue.length > 0 && doneCount === queue.length
    // Avance total: lo ya subido más lo que lleva el archivo en curso
    const overallPercent = useMemo(() => {
        const total = queue.reduce((sum, item) => sum + item.file.size, 0)
        if (total === 0) return 0
        const sent = queue.reduce((sum, item) => sum + item.file.size * ((item.status === "completed" ? 100 : item.progress) / 100), 0)
        return Math.round((sent / total) * 100)
    }, [queue])

    const addFiles = (files: FileList | File[]) => {
        const items: UploadFileItem[] = Array.from(files).map((file) => ({
            id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
            file,
            progress: 0,
            status: "queued",
        }))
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

    const patch = (id: string, change: Partial<UploadFileItem>) => setQueue((prev) => prev.map((f) => (f.id === id ? { ...f, ...change } : f)))

    const startUpload = async () => {
        if (pending.length === 0 || overQuota) return
        setIsUploading(true)
        for (const item of pending) {
            patch(item.id, { status: "uploading", progress: 0, errorMessage: undefined })
            try {
                await uploadMutation.mutateAsync({ file: item.file, parentId, onProgress: (percent) => patch(item.id, { progress: percent }) })
                patch(item.id, { status: "completed", progress: 100 })
            } catch (err) {
                patch(item.id, { status: "error", errorMessage: err instanceof Error ? err.message : "No se pudo subir el archivo." })
            }
        }
        setIsUploading(false)
    }

    const handleClose = () => {
        if (isUploading) return
        setQueue([])
        close()
    }

    const uploadingIndex = queue.findIndex((item) => item.status === "uploading")
    const hasFiles = queue.length > 0

    return (
        <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
            {/* Alto fijo: el modal no cambia de tamaño al agregar archivos */}
            <DialogContent className="h-[34rem] grid-rows-[auto_minmax(0,1fr)_auto] sm:max-w-xl" showCloseButton={!isUploading}>
                <DialogHeader>
                    <DialogTitle>Subir archivos</DialogTitle>
                    <DialogDescription>
                        {remaining !== null && storage
                            ? `Te quedan ${formatBytes(remaining)} de ${formatBytes(storage.maxBytes)} de espacio en tu plan.`
                            : "Elige los archivos que quieres guardar en esta carpeta."}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex min-h-0 flex-col gap-3">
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
                                "flex flex-1 flex-col items-center justify-center gap-3 rounded-lg border border-dashed p-6 text-center transition-colors outline-none",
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
                                        <li key={item.id} className="space-y-2 px-3 py-2.5">
                                            <div className="flex items-center gap-3">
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
                                                    <p
                                                        className={cn(
                                                            "text-xs",
                                                            item.status === "error" ? "text-destructive" : "text-muted-foreground"
                                                        )}
                                                    >
                                                        {item.status === "error"
                                                            ? (item.errorMessage ?? "No se pudo subir")
                                                            : formatBytes(item.file.size)}
                                                    </p>
                                                </div>
                                                {item.status === "uploading" && (
                                                    <span className="flex items-center gap-2 text-sm text-muted-foreground tabular-nums">
                                                        <Spinner className="size-4 text-primary" />
                                                        {item.progress}%
                                                    </span>
                                                )}
                                                {item.status === "completed" && (
                                                    <span className="flex size-6 animate-in items-center justify-center rounded-full bg-primary text-primary-foreground duration-300 zoom-in-50">
                                                        <Check className="size-3.5" />
                                                    </span>
                                                )}
                                                {item.status === "error" && <AlertCircle className="size-4 text-destructive" aria-hidden="true" />}
                                                {!isUploading && item.status !== "completed" && (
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
                                                )}
                                            </div>
                                            {item.status === "uploading" && (
                                                <div
                                                    className="h-1.5 overflow-hidden rounded-full bg-muted"
                                                    role="progressbar"
                                                    aria-valuenow={item.progress}
                                                    aria-valuemin={0}
                                                    aria-valuemax={100}
                                                >
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-primary/70 to-primary transition-[width] duration-300 ease-out"
                                                        style={{ width: `${Math.max(item.progress, 4)}%` }}
                                                    />
                                                </div>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {overQuota && storage ? (
                                <Alert variant="destructive">
                                    <AlertCircle />
                                    <AlertTitle>No hay espacio suficiente</AlertTitle>
                                    <AlertDescription>
                                        Estos archivos suman {formatBytes(pendingBytes)} y te quedan {formatBytes(remaining ?? 0)}. Quita algunos para
                                        continuar.
                                    </AlertDescription>
                                </Alert>
                            ) : (
                                !isUploading &&
                                !allCompleted && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-10 gap-2 self-start text-sm"
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <Plus className="size-4" />
                                        Agregar más
                                    </Button>
                                )
                            )}
                        </>
                    )}
                </div>

                <DialogFooter className="items-center sm:justify-between">
                    <p className="text-sm text-muted-foreground" aria-live="polite">
                        {isUploading
                            ? `Subiendo ${uploadingIndex + 1} de ${queue.length} · ${overallPercent}%`
                            : allCompleted
                              ? doneCount === 1
                                  ? "Se subió 1 archivo."
                                  : `Se subieron ${doneCount} archivos.`
                              : hasFiles
                                ? `${queue.length} ${queue.length === 1 ? "archivo" : "archivos"} · ${formatBytes(queue.reduce((s, i) => s + i.file.size, 0))}`
                                : ""}
                    </p>
                    <div className="flex gap-2">
                        <Button type="button" variant="outline" onClick={handleClose} disabled={isUploading}>
                            {allCompleted ? "Listo" : "Cancelar"}
                        </Button>
                        {!allCompleted && (
                            <Button type="button" onClick={startUpload} disabled={isUploading || pending.length === 0 || overQuota}>
                                {isUploading ? (
                                    <>
                                        <Spinner />
                                        Subiendo…
                                    </>
                                ) : pending.some((item) => item.status === "error") && pending.every((item) => item.status === "error") ? (
                                    <>
                                        <RotateCw />
                                        Reintentar
                                    </>
                                ) : (
                                    `Subir ${pending.length || ""} ${pending.length === 1 ? "archivo" : "archivos"}`.replace("  ", " ")
                                )}
                            </Button>
                        )}
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
