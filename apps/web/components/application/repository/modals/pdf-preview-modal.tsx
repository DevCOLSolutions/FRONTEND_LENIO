"use client"

import React from "react"
import { useModalStore } from "@/store/modal-store"
import { useFileDownload, useFilePreview } from "@/hooks/repository/use-file-download"
import { RepoNode } from "@/types/RepoNode"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Download, Loader2, CloudOff, RefreshCw, X } from "lucide-react"

export const PdfPreviewModal: React.FC = () => {
  const { type, data, close } = useModalStore()
  const isModalOpen = type === "preview-pdf"

  const node = data?.node
  const nodeId = data?.resourceId || node?.id || node?.publicId || ""
  const fileName = data?.resourceName || node?.name || "Documento.pdf"

  const {
    data: previewData,
    isLoading,
    isError,
    refetch,
  } = useFilePreview(isModalOpen ? nodeId : null)

  const downloadMutation = useFileDownload()

  const previewUrl =
    previewData?.previewUrl ||
    data?.fileUrl ||
    (node as RepoNode & { fileUrl?: string })?.fileUrl ||
    ""

  const handleDownload = () => {
    if (!nodeId) return
    downloadMutation.mutate({ nodeId, fileName })
  }

  // Siempre abre al 100 %. El visor nativo del navegador ya trae zoom, giro, impresión y descarga.
  const iframeSrc = previewUrl
    ? previewUrl.includes("#")
      ? previewUrl
      : `${previewUrl}#zoom=100&toolbar=1&navpanes=0`
    : ""

  return (
    <Dialog open={isModalOpen} onOpenChange={(openState) => !openState && close()}>
      <DialogContent showCloseButton={false} className="flex h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-none flex-col overflow-hidden p-0 sm:max-w-none">
        <DialogHeader className="flex shrink-0 flex-row items-center justify-between gap-4 space-y-0 border-b border-border px-4 py-2">
          <DialogTitle className="truncate text-sm font-medium text-foreground">{fileName}</DialogTitle>
          <DialogDescription className="sr-only">Vista previa del documento PDF</DialogDescription>
          <DialogClose asChild>
            <Button variant="outline" size="icon-sm" className="shrink-0">
              <X className="size-4" />
              <span className="sr-only">Cerrar</span>
            </Button>
          </DialogClose>
        </DialogHeader>

        <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-muted/20">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <Loader2 className="size-8 animate-spin text-primary" />
              <p className="text-sm">Cargando documento…</p>
            </div>
          ) : isError || !previewUrl ? (
            <div className="m-4 w-full max-w-md space-y-4 rounded-lg border border-border bg-card p-6 text-center">
              <CloudOff className="mx-auto size-6 text-muted-foreground" />
              <div className="space-y-1">
                <h3 className="text-sm font-medium text-foreground">No se pudo cargar el documento</h3>
                <p className="text-xs text-muted-foreground">
                  Intenta de nuevo o descárgalo para verlo en tu equipo.
                </p>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Button variant="outline" size="sm" onClick={() => refetch()}>
                  <RefreshCw className="size-4" />
                  Reintentar
                </Button>
                <Button size="sm" onClick={handleDownload}>
                  <Download className="size-4" />
                  Descargar
                </Button>
              </div>
            </div>
          ) : (
            <iframe src={iframeSrc} title={fileName} className="h-full w-full bg-background" />
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
