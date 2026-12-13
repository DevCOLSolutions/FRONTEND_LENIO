"use client"

import React, { useState, useRef } from "react"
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
  Minimize2,
  FileText,
  Loader2,
  Check,
  RotateCw,
  Printer,
  ExternalLink,
  RefreshCw,
  CloudOff,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"

export const PdfPreviewModal: React.FC = () => {
  const { type, data, close, open } = useModalStore()
  const isModalOpen = type === "preview-pdf"

  const node = data?.node
  const nodeId = data?.resourceId || node?.id || node?.publicId || ""
  const fileName = data?.resourceName || node?.name || "Documento.pdf"
  const sizeInBytes = data?.sizeInBytes || node?.size || node?.sizeInBytes || null

  const [zoomLevel, setZoomLevel] = useState(100)
  const [rotation, setRotation] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [iframeKey, setIframeKey] = useState(0)

  const iframeRef = useRef<HTMLIFrameElement>(null)

  const {
    data: previewData,
    isLoading,
    isError,
    error,
    refetch,
  } = useFilePreview(isModalOpen ? nodeId : null)

  const downloadMutation = useFileDownload()

  const rawUrl =
    previewData?.previewUrl ||
    data?.fileUrl ||
    (node as RepoNode & { fileUrl?: string })?.fileUrl ||
    ""

  const previewUrl = rawUrl || "/sample.pdf"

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
      description: "El enlace al documento PDF ha sido copiado al portapapeles.",
    })
    setTimeout(() => setCopied(false), 2000)
  }

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.focus()
        iframeRef.current.contentWindow.print()
      } catch {
        window.open(previewUrl, "_blank")
      }
    } else {
      window.open(previewUrl, "_blank")
    }
  }

  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360)
  }

  const handleReload = () => {
    setIframeKey((k) => k + 1)
    refetch()
  }

  const handleDelete = () => {
    close()
    open("delete", {
      resourceId: nodeId,
      resourceName: fileName,
      resourceType: "document",
    })
  }

  // Generamos la URL con parámetros de visor PDF embebido
  const iframeSrc = previewUrl
    ? previewUrl.includes("#")
      ? previewUrl
      : `${previewUrl}#view=FitH&toolbar=1&navpanes=0`
    : ""

  return (
    <Dialog open={isModalOpen} onOpenChange={(openState) => !openState && close()}>
      <DialogContent
        className={cn(
          "bg-background border border-border shadow-2xl flex flex-col p-0 overflow-hidden transition-all duration-300",
          isFullscreen
            ? "max-w-none w-screen h-screen rounded-none border-none"
            : "max-w-5xl w-[95vw] h-[90vh] rounded-2xl"
        )}
      >
        {/* 1. Barra Superior con Información del Documento y Acciones */}
        <DialogHeader className="p-3.5 px-5 border-b border-border bg-muted/40 flex flex-row items-center justify-between gap-4 shrink-0 space-y-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="size-9 rounded-xl bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 border border-red-500/20 shadow-2xs">
              <FileText className="size-4.5" />
            </div>
            <div className="min-w-0">
              <DialogTitle className="text-sm font-bold text-foreground truncate max-w-sm sm:max-w-md">
                {fileName}
              </DialogTitle>
              <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                <Badge variant="outline" className="text-[9px] font-semibold bg-red-500/10 text-red-600 border-red-200 dark:border-red-900/40 px-1.5 py-0">
                  PDF
                </Badge>
                {sizeInBytes && <span>• {formatBytes(sizeInBytes)}</span>}
                <span className="hidden sm:inline">• Cloudflare R2</span>
              </div>
            </div>
          </div>

          {/* Barra de Herramientas del Visor PDF */}
          <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
            {/* Controles de Zoom y Rotación */}
            {!isError && (
              <div className="hidden md:flex items-center gap-1 bg-muted/80 p-1 rounded-xl border border-border/60 mr-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-foreground rounded-lg"
                  onClick={() => setZoomLevel((z) => Math.max(50, z - 25))}
                  title="Alejar"
                >
                  <ZoomOut className="size-3.5" />
                </Button>
                <span className="text-[11px] font-semibold text-muted-foreground w-10 text-center select-none">
                  {zoomLevel}%
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-foreground rounded-lg"
                  onClick={() => setZoomLevel((z) => Math.min(200, z + 25))}
                  title="Acercar"
                >
                  <ZoomIn className="size-3.5" />
                </Button>

                <div className="w-[1px] h-3.5 bg-border mx-0.5" />

                <Button
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-foreground rounded-lg"
                  onClick={handleRotate}
                  title="Girar 90°"
                >
                  <RotateCw className="size-3.5" />
                </Button>
              </div>
            )}

            {/* Imprimir */}
            {previewUrl && !isError && (
              <Button
                variant="outline"
                size="sm"
                onClick={handlePrint}
                className="h-8 text-xs gap-1.5 hidden sm:flex rounded-xl"
                title="Imprimir documento"
              >
                <Printer className="size-3.5" />
                <span className="hidden lg:inline">Imprimir</span>
              </Button>
            )}

            {/* Abrir en nueva pestaña */}
            {previewUrl && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(previewUrl, "_blank")}
                className="h-8 text-xs gap-1.5 hidden sm:flex rounded-xl"
                title="Abrir en pestaña nueva"
              >
                <ExternalLink className="size-3.5" />
                <span className="hidden lg:inline">Nueva pestaña</span>
              </Button>
            )}

            {/* Copiar enlace */}
            {previewUrl && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopyLink}
                className="h-8 text-xs gap-1.5 rounded-xl"
                title="Copiar enlace"
              >
                {copied ? <Check className="size-3.5 text-emerald-600" /> : <Link2 className="size-3.5" />}
                <span className="hidden md:inline">{copied ? "Copiado" : "Copiar"}</span>
              </Button>
            )}

            {/* Descargar Forzado */}
            <Button
              size="sm"
              onClick={handleDownload}
              className="h-8 text-xs !bg-[#19303E] !text-white gap-1.5 font-medium rounded-xl shadow-xs"
            >
              <Download className="size-3.5" />
              <span>Descargar</span>
            </Button>

            {/* Pantalla Completa */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="size-8 text-muted-foreground hover:text-foreground rounded-xl"
              title={isFullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
            >
              {isFullscreen ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
            </Button>

            {/* Eliminar */}
            <Button
              variant="ghost"
              size="icon"
              onClick={handleDelete}
              className="size-8 text-muted-foreground hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-xl"
              title="Mover a la papelera"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </DialogHeader>

        {/* 2. Área Central del Visor PDF */}
        <div className="flex-1 bg-muted/20 overflow-hidden relative flex flex-col items-center justify-center">
          {isLoading ? (
            <div className="flex flex-col items-center gap-3 text-muted-foreground">
              <Loader2 className="size-9 animate-spin text-primary" />
              <div className="text-center space-y-0.5">
                <p className="text-xs font-semibold text-foreground">Generando visor de PDF seguro...</p>
                <p className="text-[11px] text-muted-foreground">Obteniendo documento desde Cloudflare R2</p>
              </div>
            </div>
          ) : isError ? (
            /* Estado de Error / Clave R2 No Encontrada */
            <div className="p-8 bg-card rounded-2xl border border-border shadow-md max-w-md w-full text-center space-y-4 m-4">
              <div className="size-14 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto border border-amber-500/20">
                <CloudOff className="size-7" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-foreground">
                  Documento no disponible en Cloudflare R2
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {(error as Error & { response?: { data?: { message?: string } } })?.response?.data?.message ||
                    "El archivo aún no ha sido cargado en el bucket de R2 o el enlace de previsualización ha expirado."}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReload}
                  className="h-8 text-xs gap-1.5 rounded-xl"
                >
                  <RefreshCw className="size-3.5" />
                  Reintentar
                </Button>
                <Button
                  size="sm"
                  onClick={handleDownload}
                  className="h-8 text-xs !bg-[#19303E] !text-white gap-1.5 rounded-xl"
                >
                  <Download className="size-3.5" />
                  Intentar Descargar
                </Button>
              </div>
            </div>
          ) : (
            <div
              className="w-full h-full flex items-center justify-center p-2 sm:p-4 overflow-auto transition-transform duration-200"
              style={{
                transform: `rotate(${rotation}deg) scale(${zoomLevel / 100})`,
                transformOrigin: "center center",
              }}
            >
              <iframe
                key={iframeKey}
                ref={iframeRef}
                src={iframeSrc}
                title={fileName}
                className="w-full h-full rounded-xl border border-border shadow-lg bg-white"
              />
            </div>
          )}
        </div>

        {/* 3. Barra Inferior de Estado */}
        <div className="p-2 px-5 border-t border-border bg-background flex items-center justify-between text-[11px] text-muted-foreground shrink-0">
          <div className="flex items-center gap-2">
            <span>Visor PDF Cloudflare R2</span>
            <span>•</span>
            <span>Zoom: {zoomLevel}%</span>
            {rotation > 0 && <span>• Rotación: {rotation}°</span>}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleReload}
              className="flex items-center gap-1 hover:text-foreground transition-colors cursor-pointer"
            >
              <RefreshCw className="size-3" />
              <span>Recargar vista</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
