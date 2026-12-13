"use client"

import React, { useState } from "react"
import { useModalStore } from "@/store/modal-store"
import { useFileDownload, useFilePreview } from "@/hooks/repository/use-file-download"
import { formatBytes } from "@/lib/bytesFormat"
import { RepoNode } from "@/types/RepoNode"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  Download,
  Link2,
  Trash2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileText,
  File,
  Loader2,
  Check,
} from "lucide-react"
import { sileo } from "sileo"

export const FilePreviewModal: React.FC = () => {
  const { type, data, close, open } = useModalStore()
  const isModalOpen = type === "preview-file"

  const node = data?.node
  const nodeId = data?.resourceId || node?.id || node?.publicId || ""
  const fileName = data?.resourceName || node?.name || "Archivo"
  const mimeType = data?.mimeType || node?.mimeType || ""
  const sizeInBytes = data?.sizeInBytes || node?.size || node?.sizeInBytes || null

  const [zoomLevel, setZoomLevel] = useState(1)
  const [copied, setCopied] = useState(false)

  const { data: previewData, isLoading } = useFilePreview(isModalOpen ? nodeId : null)
  const downloadMutation = useFileDownload()

  const previewUrl = previewData?.previewUrl || data?.fileUrl || (node as RepoNode & { fileUrl?: string })?.fileUrl || ""
  const finalMime = previewData?.mimeType || mimeType || ""
  const ext = fileName.split(".").pop()?.toLowerCase() || ""

  const isImage =
    finalMime.startsWith("image/") || ["jpg", "jpeg", "png", "webp", "gif", "svg"].includes(ext)
  const isPdf = finalMime === "application/pdf" || ext === "pdf"
  const isVideo = finalMime.startsWith("video/") || ["mp4", "webm", "mov"].includes(ext)
  const isAudio = finalMime.startsWith("audio/") || ["mp3", "wav", "ogg"].includes(ext)

  const handleDownload = () => {
    if (!nodeId) return
    downloadMutation.mutate({ nodeId, fileName })
  }

  const handleCopyLink = () => {
    const shareUrl = previewUrl || window.location.href
    navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    sileo.success({
      title: "Enlace copiado",
      description: "El enlace al archivo ha sido copiado al portapapeles.",
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDelete = () => {
    close()
    open("delete", {
      resourceId: nodeId,
      resourceName: fileName,
      resourceType: "document",
    })
  }

  return (
    <Dialog open={isModalOpen} onOpenChange={(openState) => !openState && close()}>
      <DialogContent className="max-w-4xl w-[95vw] h-[88vh] bg-background border border-border shadow-2xl flex flex-col p-0 overflow-hidden">
        {/* 1. Barra Superior con Acciones */}
        <DialogHeader className="p-4 px-6 border-b border-border bg-muted/30 flex flex-row items-center justify-between gap-4 shrink-0 space-y-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 border border-primary/20">
              <FileText className="size-4" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-sm font-bold text-foreground truncate max-w-md">
                {fileName}
              </DialogTitle>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                {sizeInBytes && <span>{formatBytes(sizeInBytes)}</span>}
                {ext && <Badge variant="secondary" className="text-[9px] uppercase px-1.5 py-0">{ext}</Badge>}
              </div>
            </div>
          </div>

          {/* Acciones */}
          <div className="flex items-center gap-2 shrink-0">
            {isImage && (
              <div className="flex items-center gap-1 bg-muted/60 p-1 rounded-xl mr-2">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-foreground"
                  onClick={() => setZoomLevel((z) => Math.max(0.5, z - 0.25))}
                  title="Alejar"
                >
                  <ZoomOut className="size-3.5" />
                </Button>
                <span className="text-[11px] font-semibold text-muted-foreground w-10 text-center">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-foreground"
                  onClick={() => setZoomLevel((z) => Math.min(3, z + 0.25))}
                  title="Acercar"
                >
                  <ZoomIn className="size-3.5" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-foreground"
                  onClick={() => setZoomLevel(1)}
                  title="Restablecer"
                >
                  <Maximize2 className="size-3.5" />
                </Button>
              </div>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyLink}
              className="h-8 text-xs gap-1.5"
            >
              {copied ? <Check className="size-3.5 text-emerald-600" /> : <Link2 className="size-3.5" />}
              <span>{copied ? "Copiado" : "Copiar enlace"}</span>
            </Button>

            <Button
              size="sm"
              onClick={handleDownload}
              className="h-8 text-xs !bg-[#19303E] !text-white gap-1.5 font-medium"
            >
              <Download className="size-3.5" />
              <span>Descargar</span>
            </Button>

            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="size-8 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
              title="Mover a la papelera"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* 2. Área Central de Visualización */}
        <div className="flex-1 bg-muted/10 overflow-auto flex items-center justify-center p-4 relative">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-xs">Cargando previsualización segura...</p>
            </div>
          ) : isImage ? (
            /* Visor de Imágenes con Zoom */
            <div className="max-w-full max-h-full overflow-auto flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewUrl || "https://images.unsplash.com/photo-1544717305-2782549b5136?w=800"}
                alt={fileName}
                style={{ transform: `scale(${zoomLevel})`, transition: "transform 0.15s ease" }}
                className="max-h-[70vh] object-contain rounded-lg shadow-md"
              />
            </div>
          ) : isPdf ? (
            /* Visor de PDF Embebido */
            <iframe
              src={previewUrl || "/sample.pdf"}
              title={fileName}
              className="w-full h-full rounded-lg border border-border shadow-xs bg-white"
            />
          ) : isVideo ? (
            /* Reproductor de Video HTML5 */
            <video
              src={previewUrl}
              controls
              autoPlay
              className="max-h-[70vh] max-w-full rounded-xl shadow-lg border border-border"
            />
          ) : isAudio ? (
            /* Reproductor de Audio HTML5 */
            <div className="p-8 bg-card rounded-2xl border border-border shadow-lg space-y-4 text-center max-w-md w-full">
              <div className="size-16 rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/40 flex items-center justify-center mx-auto">
                <FileText className="size-8" />
              </div>
              <p className="text-sm font-bold text-foreground truncate">{fileName}</p>
              <audio src={previewUrl} controls className="w-full" />
            </div>
          ) : (
            /* Fallback Binario / No Soportado para Vista Previa */
            <div className="text-center p-8 bg-card rounded-2xl border border-border shadow-sm max-w-md space-y-4">
              <div className="size-16 rounded-2xl bg-muted/60 flex items-center justify-center mx-auto border text-muted-foreground">
                <File className="size-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-sm font-bold text-foreground">{fileName}</h4>
                <p className="text-xs text-muted-foreground">
                  La vista previa directa no está disponible para este formato. Descarga el archivo para abrirlo en tu equipo.
                </p>
              </div>
              <Button
                onClick={handleDownload}
                className="text-xs !bg-[#19303E] !text-white gap-1.5 mx-auto"
              >
                <Download className="size-3.5" />
                Descargar {formatBytes(sizeInBytes || 0)}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
