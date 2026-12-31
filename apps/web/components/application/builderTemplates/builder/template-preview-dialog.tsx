"use client"

import React, { useMemo } from "react"
import { Pencil } from "lucide-react"
import { TemplateCanvas } from "@/types/builderTemplate/canvas/template-canvas"
import { TemplateNode } from "@/types/builderTemplate/template-node"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { exampleReportCardVariables } from "@/lib/builderTemplate/report-card/example-report-card"
import { useWorkspaceStore } from "@/store/workspace-store"
import { FillContext, type FillContextValue } from "../renderer/fill-context"
import TemplatePaper from "../renderer/template-paper"
import { Button } from "@workspace/ui/components/button"
import { PaperDialog } from "./paper-dialog"

interface TemplatePreviewDialogProps {
  isOpen: boolean
  onClose: () => void
  nombreTemplate: string
  tipo?: TemplateKind
  root: TemplateNode | null
  canvas: TemplateCanvas
  onEdit?: () => void
}

export default function TemplatePreviewDialog({
  isOpen,
  onClose,
  nombreTemplate,
  tipo,
  root,
  canvas,
  onEdit,
}: TemplatePreviewDialogProps) {
  const isReportCard = tipo === "boletin"
  const workspace = useWorkspaceStore((s) => s.active)
  // El boletín se ve lleno, con los datos del colegio y un estudiante de ejemplo; los demás, como formato vacío.
  const fill = useMemo<FillContextValue | null>(
    () => (isReportCard ? { values: {}, setValue: () => {}, readOnly: true, variables: exampleReportCardVariables(workspace, new Date().toLocaleDateString("es-CO")) } : null),
    [isReportCard, workspace]
  )

  if (!root) return null

  const { page } = canvas

  return (
    <PaperDialog
      isOpen={isOpen}
      onClose={onClose}
      title={`Vista previa: ${nombreTemplate}`}
      description={`Hoja ${page.tamano.toUpperCase()} (${page.orientacion === "landscape" ? "Horizontal" : "Vertical"})${isReportCard ? " · con un estudiante de ejemplo" : ""}`}
      actions={
        onEdit && (
          <Button
            type="button"
            size="sm"
            onClick={() => {
              onClose()
              onEdit()
            }}
            className="gap-1.5 text-xs font-medium rounded-lg bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <Pencil className="size-3.5" />
            <span>Editar plantilla</span>
          </Button>
        )
      }
    >
      <FillContext.Provider value={fill}>
        <TemplatePaper root={root} canvas={canvas} />
      </FillContext.Provider>
    </PaperDialog>
  )
}
