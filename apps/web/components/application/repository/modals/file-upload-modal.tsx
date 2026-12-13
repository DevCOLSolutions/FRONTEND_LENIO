"use client"

import React, { useState, useRef, useCallback } from "react"
import { useModalStore } from "@/store/modal-store"
import { useFileUpload } from "@/hooks/repository/use-file-upload"
import { useRepositoryStorage } from "@/hooks/repository/use-repository-nodes"
import { formatBytes } from "@/lib/bytesFormat"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Label } from "@workspace/ui/components/label"
import {
  UploadCloud,
  File,
  FileText,
  FileSpreadsheet,
  Image as ImageIcon,
  Film,
  Music,
  Code2,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Globe2,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"

interface UploadFileItem {
  id: string
  file: File
  progress: number
  status: "queued" | "uploading" | "completed" | "error"
  errorMessage?: string
}

function getFileIcon(fileName: string, mimeType: string) {
  const ext = fileName.split(".").pop()?.toLowerCase() || ""
  if (mimeType.startsWith("image/") || ["jpg", "jpeg", "png", "gif", "webp", "svg"].includes(ext)) {
    return <ImageIcon className="size-5 text-blue-500" />
  }
  if (mimeType === "application/pdf" || ext === "pdf") {
    return <FileText className="size-5 text-red-500" />
  }
  if (
    mimeType.includes("spreadsheet") ||
    mimeType.includes("excel") ||
    ["xls", "xlsx", "csv"].includes(ext)
  ) {
    return <FileSpreadsheet className="size-5 text-emerald-500" />
  }
  if (mimeType.startsWith("video/") || ["mp4", "mkv", "mov", "webm"].includes(ext)) {
    return <Film className="size-5 text-purple-500" />
  }
  if (mimeType.startsWith("audio/") || ["mp3", "wav", "ogg"].includes(ext)) {
    return <Music className="size-5 text-amber-500" />
  }
  if (["js", "ts", "tsx", "jsx", "html", "css", "py", "json"].includes(ext)) {
    return <Code2 className="size-5 text-cyan-500" />
  }
  return <File className="size-5 text-muted-foreground" />
}

export const FileUploadModal: React.FC = () => {
  const { type, data, close } = useModalStore()
  const isModalOpen = type === "upload-file"
  const parentId = data?.parentId || null

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [filesQueue, setFilesQueue] = useState<UploadFileItem[]>([])
  const [isPublic, setIsPublic] = useState(false)
  const [isUploadingAll, setIsUploadingAll] = useState(false)

  const uploadMutation = useFileUpload()
  const { data: storage } = useRepositoryStorage()

  const handleAddFiles = (newFiles: FileList | File[]) => {
    const items: UploadFileItem[] = Array.from(newFiles).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      file,
      progress: 0,
      status: "queued",
    }))
    setFilesQueue((prev) => [...prev, ...items])
  }

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleAddFiles(e.dataTransfer.files)
    }
  }, [])

  const handleRemoveFile = (id: string) => {
    setFilesQueue((prev) => prev.filter((item) => item.id !== id))
  }

  const handleStartUpload = async () => {
    if (filesQueue.length === 0) return

    // Validar espacio restante en storage
    const totalBytesToUpload = filesQueue
      .filter((item) => item.status === "queued" || item.status === "error")
      .reduce((acc, item) => acc + item.file.size, 0)

    if (storage && storage.usedBytes + totalBytesToUpload > storage.maxBytes) {
      sileo.error({
        title: "Límite de almacenamiento",
        description: `Los archivos exceden la cuota disponible de tu plan (${formatBytes(storage.maxBytes - storage.usedBytes)} libres).`,
      })
      return
    }

    setIsUploadingAll(true)

    for (let i = 0; i < filesQueue.length; i++) {
      const item = filesQueue[i]
      if (!item || item.status === "completed") continue

      setFilesQueue((prev) =>
        prev.map((f, idx) => (idx === i ? { ...f, status: "uploading", progress: 0 } : f))
      )

      try {
        await uploadMutation.mutateAsync({
          file: item.file,
          parentId,
          isPublic,
          onProgress: (percent) => {
            setFilesQueue((prev) =>
              prev.map((f, idx) => (idx === i ? { ...f, progress: percent } : f))
            )
          },
        })

        setFilesQueue((prev) =>
          prev.map((f, idx) =>
            idx === i ? { ...f, status: "completed", progress: 100 } : f
          )
        )
      } catch (err) {
        const errMessage = err instanceof Error ? err.message : "Error al subir"
        setFilesQueue((prev) =>
          prev.map((f, idx) =>
            idx === i
              ? {
                  ...f,
                  status: "error",
                  errorMessage: errMessage,
                }
              : f
          )
        )
      }
    }

    setIsUploadingAll(false)
  }

  const allCompleted =
    filesQueue.length > 0 && filesQueue.every((f) => f.status === "completed")

  const handleClose = () => {
    if (isUploadingAll) return
    setFilesQueue([])
    setIsPublic(false)
    close()
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-xl bg-background border border-border shadow-xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 border-b border-border">
          <DialogTitle className="text-lg font-bold text-foreground flex items-center gap-2">
            <UploadCloud className="size-5 text-primary" />
            Subir archivos al Repositorio
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Arrastra tus documentos o selecciónalos para subirlos a Cloudflare R2.
          </DialogDescription>
        </DialogHeader>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Zona Drag & Drop */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-3",
              isDragOver
                ? "border-primary bg-primary/5 scale-[0.99]"
                : "border-border hover:border-primary/50 hover:bg-muted/30"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={(e) => {
                if (e.target.files) {
                  handleAddFiles(e.target.files)
                }
              }}
            />
            <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center text-muted-foreground border">
              <UploadCloud className="size-6 text-primary" />
            </div>
            <div className="space-y-1 text-center">
              <p className="text-sm font-semibold text-foreground">
                Haz clic para examinar o arrastra tus archivos aquí
              </p>
              <p className="text-xs text-muted-foreground">
                Soporta PDFs, imágenes, videos, hojas de cálculo y documentos de hasta 500 MB
              </p>
            </div>
          </div>

          {/* Switch de recurso público para el colegio */}
          <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
            <div className="flex items-center gap-2.5">
              <Globe2 className="size-4 text-muted-foreground" />
              <div className="space-y-0.5">
                <Label className="text-xs font-semibold text-foreground cursor-pointer">
                  Recurso público institucional
                </Label>
                <p className="text-[11px] text-muted-foreground">
                  Visible para todos los docentes y estudiantes del workspace.
                </p>
              </div>
            </div>
            <Switch checked={isPublic} onCheckedChange={setIsPublic} />
          </div>

          {/* Cola de Archivos */}
          {filesQueue.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Archivos en cola ({filesQueue.length})
                </span>
                {!isUploadingAll && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                    className="h-7 text-xs gap-1 text-primary"
                  >
                    <Plus className="size-3.5" />
                    Añadir más
                  </Button>
                )}
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {filesQueue.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-border bg-card space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {getFileIcon(item.file.name, item.file.type)}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate max-w-xs sm:max-w-sm">
                            {item.file.name}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {formatBytes(item.file.size)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {item.status === "completed" && (
                          <span className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                            <CheckCircle2 className="size-3.5" /> Listo
                          </span>
                        )}
                        {item.status === "error" && (
                          <span className="flex items-center gap-1 text-[11px] text-red-500 font-semibold" title={item.errorMessage}>
                            <AlertCircle className="size-3.5" /> Error
                          </span>
                        )}
                        {item.status === "uploading" && (
                          <span className="text-[11px] font-bold text-primary">
                            {item.progress}%
                          </span>
                        )}
                        {!isUploadingAll && item.status !== "completed" && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveFile(item.id)}
                            className="size-6 text-muted-foreground hover:text-red-500"
                          >
                            <X className="size-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Barra de Progreso */}
                    {item.status === "uploading" && (
                      <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-primary transition-all duration-200 rounded-full"
                          style={{ width: `${item.progress}%` }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-4 border-t border-border bg-muted/20 flex items-center justify-between gap-2">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isUploadingAll}
            className="text-xs"
          >
            {allCompleted ? "Listo" : "Cancelar"}
          </Button>

          {!allCompleted && (
            <Button
              onClick={handleStartUpload}
              disabled={isUploadingAll || filesQueue.length === 0}
              className="text-xs !bg-[#19303E] !text-white gap-1.5 font-medium"
            >
              {isUploadingAll ? (
                <>Subiendo archivos...</>
              ) : (
                <>
                  <UploadCloud className="size-3.5" />
                  Subir {filesQueue.length} {filesQueue.length === 1 ? "archivo" : "archivos"}
                </>
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
