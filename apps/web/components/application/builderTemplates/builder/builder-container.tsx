"use client"

import { useEffect, useState, useRef } from "react"
import { useParams, useRouter } from "next/navigation"
import { useShallow } from "zustand/react/shallow"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { createNode } from "@/lib/builderTemplate/template-node-factory"
import { obtenerBorradorActivo, obtenerVersionPublicada } from "@/lib/builderTemplate/template-version-rules"
import { MARGENES_DEFAULT } from "@/types/builderTemplate/template-page"
import BuilderToolbar from "./builder-toolbar"
import BuilderSidebar from "./builder-sidebar"
import BuilderCanvas from "./builder-canvas"
import BuilderInspector from "./builder-inspector"
import TemplatePreviewDialog from "./template-preview-dialog"
import { useTemplate } from "@/hooks/builderTemplate/use-template"
import { useTemplateVersions } from "@/hooks/builderTemplate/use-template-versions"
import { useSaveDraft } from "@/hooks/builderTemplate/use-save-draft"
import { usePublishVersion } from "@/hooks/builderTemplate/use-publish-version"
import TemplateDndContext from "../renderer/template-dnd-context"
import { TemplateVersion } from "@/types/builderTemplate/template-version"
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import { PixelGrid } from "@/types/builderTemplate/grid/pixel-grid"

import SaveSectionModal from "./save-section-modal"

interface BuilderContainerProps {
  templateNanoId: string
}

export default function BuilderContainer({ templateNanoId }: BuilderContainerProps) {
  const router = useRouter()
  const { nanoId: workspaceNanoId } = useParams<{ nanoId: string }>()

  const { data: template, isLoading: isLoadingTemplate } = useTemplate(templateNanoId)
  const { data: versionesData, isLoading: isLoadingVersions } = useTemplateVersions(template?.id ?? "")

  const canvasRef = useRef<HTMLDivElement>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const {
    canvas,
    zoom,
    setZoom,
    undo,
    showGrid,
    redo,
    puedeDeshacer,
    puedeRehacer,
    loadVersion,
    isDirty,
    selectedNodeId,
    seleccionarNodo,
    eliminarNodoSeleccionado,
    sectionModalTarget,
    cerrarModalGuardarSeccion,
  } = useTemplateBuilderStore(
    useShallow((s) => ({
      canvas: s.canvas,
      zoom: s.zoom,
      setZoom: s.setZoom,
      undo: s.undo,
      showGrid: s.showGrid,
      redo: s.redo,
      puedeDeshacer: s.puedeDeshacer,
      puedeRehacer: s.puedeRehacer,
      loadVersion: s.loadVersion,
      isDirty: s.isDirty,
      selectedNodeId: s.selectedNodeId,
      seleccionarNodo: s.seleccionarNodo,
      eliminarNodoSeleccionado: s.eliminarNodoSeleccionado,
      sectionModalTarget: s.sectionModalTarget,
      cerrarModalGuardarSeccion: s.cerrarModalGuardarSeccion,
    }))
  )
  const root = useTemplateBuilderStore((s) => s.root)

  const [pixelGrid, setPixelGrid] = useState<PixelGrid>({
    columnWidthPx: 0,
    rowHeightPx: 0,
    columns: canvas.grid.columns,
  })

  const saveDraft = useSaveDraft()
  const publishVersion = usePublishVersion(template?.id ?? "")

  // Carga la versión correspondiente de la plantilla al entrar o cambiar de formato
  useEffect(() => {
    if (!template) return
    if (isLoadingVersions) return

    const currentLoadedTemplateId = useTemplateBuilderStore.getState().templateId
    if (currentLoadedTemplateId === template.id && root) return

    const versiones = versionesData?.items ?? []
    const borrador = obtenerBorradorActivo(versiones)
    const publicada = obtenerVersionPublicada(versiones)

    if (borrador) {
      loadVersion(borrador)
    } else if (publicada) {
      loadVersion(publicada)
    } else {
      const nuevaVersion: TemplateVersion = {
        id: `tplv_${Date.now()}`,
        templateId: template.id,
        versionNumber: 1,
        status: "draft",
        root: createNode("section"),
        canvas: {
          page: {
            tamano: "carta",
            orientacion: "portrait",
            margenes: MARGENES_DEFAULT,
          },
          grid: {
            columns: 12,
            rowHeightMm: GRID_ROW_HEIGHT_MM,
          },
        },
        variables: [],
        createdAt: new Date().toISOString(),
        createdBy: template.creadoPor || "system",
      }

      loadVersion(nuevaVersion)
    }
  }, [template, versionesData, isLoadingVersions, templateNanoId, loadVersion, root])

  // Atajos de teclado: Delete, Escape, Undo/Redo
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement
      const isInput =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable

      if (isInput) return

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selectedNodeId && root && selectedNodeId !== root.id) {
          e.preventDefault()
          eliminarNodoSeleccionado()
        }
      } else if (e.key === "Escape") {
        seleccionarNodo(null)
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault()
        if (e.shiftKey) {
          if (puedeRehacer()) redo()
        } else {
          if (puedeDeshacer()) undo()
        }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault()
        if (puedeRehacer()) redo()
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [selectedNodeId, root, puedeDeshacer, puedeRehacer, undo, redo, eliminarNodoSeleccionado, seleccionarNodo])

  const handleVolver = () => {
    router.push(`/w/${workspaceNanoId || ""}/forms`)
  }

  const handleGuardar = () => {
    if (!root || !template) return
    saveDraft.mutate({
      templateId: template.id,
      root,
      canvas,
      variables: useTemplateBuilderStore.getState().variables,
    })
  }

  const handlePublicar = async () => {
    if (!template || !root) return
    const { versionId, isDirty: hasUnsavedChanges } = useTemplateBuilderStore.getState()

    if (!versionId || versionId === "nuevo" || hasUnsavedChanges) {
      const saved = await saveDraft.mutateAsync({
        templateId: template.id,
        root,
        canvas,
        variables: useTemplateBuilderStore.getState().variables,
      })
      if (saved?.id) {
        publishVersion.mutate(saved.id)
      }
    } else {
      publishVersion.mutate(versionId)
    }
  }

  if (isLoadingTemplate || (!template && !root)) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground h-full">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        <p>Cargando formato pedagógico...</p>
      </div>
    )
  }

  if (!template) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center gap-3 text-sm text-muted-foreground h-full p-6 text-center">
        <p className="text-base font-semibold text-slate-800">Formato no encontrado</p>
        <p className="text-xs text-slate-500 max-w-sm">
          No se encontró la plantilla solicitada o fue eliminada previamente.
        </p>
        <button
          onClick={handleVolver}
          className="px-4 py-2 bg-slate-900 text-white rounded-md text-xs font-medium hover:bg-slate-800 transition-colors"
        >
          Volver a Formatos
        </button>
      </div>
    )
  }

  const versiones = versionesData?.items ?? []
  const activeVersion = versiones.find((v) => v.id === useTemplateBuilderStore.getState().versionId)
  const isPublished = activeVersion?.status === "published"

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">
      <BuilderToolbar
        nombreTemplate={template.nombre}
        generationStrategy={template.generationStrategy}
        frecuencia={template.frecuencia}
        status={isPublished ? "published" : "draft"}
        isDirty={isDirty}
        zoom={zoom}
        puedeDeshacer={puedeDeshacer()}
        puedeRehacer={puedeRehacer()}
        guardando={saveDraft.isPending}
        publicando={publishVersion.isPending}
        onVolver={handleVolver}
        onUndo={undo}
        onRedo={redo}
        onZoomIn={() => setZoom(zoom + 0.1)}
        onZoomOut={() => setZoom(zoom - 0.1)}
        onPreview={() => setIsPreviewOpen(true)}
        onGuardar={handleGuardar}
        onPublicar={handlePublicar}
      />

      <TemplateDndContext pixelGrid={pixelGrid}>
        <div className="flex flex-1 overflow-hidden min-h-0">
          <BuilderSidebar />

          <BuilderCanvas
            canvas={canvas}
            zoom={zoom}
            showGrid={showGrid}
            canvasRef={canvasRef}
            pixelGrid={pixelGrid}
            onPixelGridChange={setPixelGrid}
          />

          <BuilderInspector />
        </div>
      </TemplateDndContext>

      {/* Modal de Vista Previa Limpia / Impresión */}
      <TemplatePreviewDialog
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        nombreTemplate={template.nombre}
        root={root}
        canvas={canvas}
      />

      {/* Modal para Guardar Sección en Biblioteca */}
      <SaveSectionModal
        isOpen={Boolean(sectionModalTarget)}
        sectionNode={sectionModalTarget}
        onClose={cerrarModalGuardarSeccion}
      />
    </div>
  )
}