"use client"

import { useEffect, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { sileo } from "sileo"
import { getApiErrorMessage } from "@/lib/api/translator"
import { documentApi } from "@/lib/builderTemplate/document-api"
import { ApiError } from "@/lib/api"
import { useCanManageDocument } from "@/hooks/builderTemplate/use-document-permissions"
import { useDuplicateTemplate } from "@/hooks/builderTemplate/use-duplicate-template"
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
import { GRID_ROW_HEIGHT_MM } from "@/lib/builderTemplate/template-node-css"
import FlowDndContext from "../flow/flow-dnd-context"
import { TemplateVersion } from "@/types/builderTemplate/template-version"

import UnsavedChangesDialog from "./unsaved-changes-dialog"
import SaveSectionModal from "./save-section-modal"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useMinimumLoader } from "@/components/application/icons/lenio-lab-loader"

interface BuilderContainerProps {
  templateNanoId: string
}

export default function BuilderContainer({ templateNanoId }: BuilderContainerProps) {
  const router = useRouter()
  const { nanoId: workspaceNanoId } = useParams<{ nanoId: string }>()

  const { data: template, isLoading: isLoadingTemplate } = useTemplate(templateNanoId)
  const showLoader = useMinimumLoader(false)
  const { data: versionesData, isLoading: isLoadingVersions } = useTemplateVersions(template?.id ?? "")

  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const canManage = useCanManageDocument()
  const duplicateTemplate = useDuplicateTemplate()
  // Solo lo gestiona su autor o quien administra el espacio; un documento archivado tampoco se edita.
  const soloLectura = Boolean(template) && (!canManage(template?.creadoPorId) || Boolean(template?.archivado))
  const queryClient = useQueryClient()

  /** Cambia datos del documento en el servidor y deja la caché al día. */
  const updateTemplate = async (changes: Parameters<typeof documentApi.update>[1]) => {
    if (!template) return
    try {
      const updated = await documentApi.update(template.nanoId, changes)
      queryClient.setQueryData(["templates", templateNanoId], updated)
      queryClient.invalidateQueries({ queryKey: ["templates", "list"] })
    } catch {
      sileo.error({ title: "No se pudo actualizar el documento", description: "Intenta nuevamente." })
    }
  }

  const handleRenameTemplate = (nombre: string) => void updateTemplate({ nombre })

  const {
    canvas,
    zoom,
    setZoom,
    undo,
    zoomMode,
    ajustarAlAncho,
    redo,
    puedeDeshacer,
    puedeRehacer,
    loadVersion,
    marcarGuardado,
    isDirty,
    selectedNodeId,
    seleccionarNodo,
    eliminarNodoSeleccionado,
    sectionModalTarget,
    cerrarModalGuardarSeccion,
    abrirModalGuardarSeccion,
  } = useTemplateBuilderStore(
    useShallow((s) => ({
      canvas: s.canvas,
      zoom: s.zoom,
      setZoom: s.setZoom,
      undo: s.undo,
      zoomMode: s.zoomMode,
      ajustarAlAncho: s.ajustarAlAncho,
      redo: s.redo,
      puedeDeshacer: s.puedeDeshacer,
      puedeRehacer: s.puedeRehacer,
      loadVersion: s.loadVersion,
      marcarGuardado: s.marcarGuardado,
      isDirty: s.isDirty,
      selectedNodeId: s.selectedNodeId,
      seleccionarNodo: s.seleccionarNodo,
      eliminarNodoSeleccionado: s.eliminarNodoSeleccionado,
      sectionModalTarget: s.sectionModalTarget,
      cerrarModalGuardarSeccion: s.cerrarModalGuardarSeccion,
      abrirModalGuardarSeccion: s.abrirModalGuardarSeccion,
    }))
  )
  const root = useTemplateBuilderStore((s) => s.root)

  const saveDraft = useSaveDraft()

  // Avisa al cerrar o recargar la pestaña con cambios sin guardar.
  useEffect(() => {
    if (!isDirty || soloLectura) return
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault()
    }
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [isDirty, soloLectura])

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
          layout: "flow",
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

  const [confirmExit, setConfirmExit] = useState(false)
  const goBack = () => router.push(`/w/${workspaceNanoId || ""}/lab`)
  // Con cambios sin guardar se pide confirmar antes de salir.
  const handleVolver = () => {
    if (isDirty && !soloLectura) setConfirmExit(true)
    else goBack()
  }

  const handleChangeKind = (tipo: TemplateKind) => void updateTemplate({ tipo })

  /** Guarda el documento completo en Biblioteca > Plantillas > Propias, con el nombre del documento. */
  const handleGuardarComoPlantilla = () => {
    if (!root) return
    abrirModalGuardarSeccion({ ...root, props: { ...root.props, name: template?.nombre ?? root.props.name } })
  }

  /** Hace una copia propia del documento y la abre para editarla. */
  const handleDuplicarParaEditar = async () => {
    if (!template || duplicateTemplate.isPending) return
    try {
      const copia = await duplicateTemplate.mutateAsync(template.nanoId)
      sileo.success({ title: "Copia creada", description: "Ahora puedes editarla." })
      router.push(`/w/${workspaceNanoId || ""}/lab/${copia.nanoId}`)
    } catch (err) {
      sileo.error({ title: "No se pudo duplicar el documento", description: getApiErrorMessage(err, "Intenta nuevamente.") })
    }
  }

  const [guardadoA, setGuardadoA] = useState<string | null>(null)
  const [errorGuardado, setErrorGuardado] = useState(false)
  const [autoguardando, setAutoguardando] = useState(false)
  /** Documento cuyo autoguardado falló: no se reintenta hasta que cambie. */
  const autoFallido = useRef<unknown>(null)

  const handleGuardar = (publish = false, auto = false) => {
    if (!root || !template || soloLectura) return
    const rootGuardado = root
    setAutoguardando(auto)
    saveDraft.mutate(
      {
        templateId: template.id,
        root,
        canvas,
        variables: useTemplateBuilderStore.getState().variables,
        publish,
      },
      {
        onSuccess: (version) => {
          // Al guardar, lo que se ve en el lienzo queda como lo guardado.
          marcarGuardado(version, rootGuardado)
          autoFallido.current = null
          setErrorGuardado(false)
          setGuardadoA(new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }))
          if (publish) sileo.success({ title: "Documento publicado", description: template.tipo === "boletin" ? "Este diseño quedó listo para los boletines del colegio." : "Ya se puede elegir para las planeaciones de las clases." })
        },
        onError: (error) => {
          setErrorGuardado(true)
          if (auto) autoFallido.current = rootGuardado
          // Un documento de Lenio Quality no se cambia en revisión ni se publica desde aquí.
          if (error instanceof ApiError && error.status === 409) {
            return sileo.error({ title: "No guardamos este cambio", description: getApiErrorMessage(error) })
          }
          if (auto) return
          return error instanceof ApiError && error.status === 403
            ? sileo.error({ title: "No puedes editar este documento", description: "Solo su autor o quien administra el espacio puede guardar cambios. Duplícalo para tener tu propia copia." })
            : sileo.error({ title: "No se pudo guardar", description: "Revisa tu conexión e intenta nuevamente." })
        },
      }
    )
  }

  // Autoguardado: unos segundos después del último cambio se guarda el borrador (sin publicar).
  const guardarAuto = useRef(handleGuardar)
  useEffect(() => {
    guardarAuto.current = handleGuardar
  })
  useEffect(() => {
    if (!isDirty || soloLectura || !root || saveDraft.isPending || autoFallido.current === root) return
    const timer = setTimeout(() => guardarAuto.current(false, true), 2500)
    return () => clearTimeout(timer)
  }, [isDirty, root, soloLectura, saveDraft.isPending])

  if (showLoader || isLoadingTemplate || (!template && !root)) {
    return <LenioLoader className="flex-1" minHeight="100%" area="lab" />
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

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">
      <UnsavedChangesDialog
        open={confirmExit}
        onOpenChange={setConfirmExit}
        onDiscard={() => {
          setConfirmExit(false)
          goBack()
        }}
      />
      <BuilderToolbar
        nombreTemplate={template.nombre}
        tipo={template.tipo}
        isDirty={isDirty}
        zoom={zoom}
        fitZoom={zoomMode === "fit"}
        onFitZoom={ajustarAlAncho}
        puedeDeshacer={puedeDeshacer()}
        puedeRehacer={puedeRehacer()}
        guardando={saveDraft.isPending}
        autoguardando={autoguardando}
        guardadoA={guardadoA}
        errorGuardado={errorGuardado}
        onVolver={handleVolver}
        onUndo={undo}
        onRedo={redo}
        onZoomIn={() => setZoom(zoom + 0.1)}
        onZoomOut={() => setZoom(zoom - 0.1)}
        onPreview={() => setIsPreviewOpen(true)}
        soloLectura={soloLectura}
        archivado={Boolean(template.archivado)}
        duplicando={duplicateTemplate.isPending}
        onDuplicarParaEditar={handleDuplicarParaEditar}
        onGuardar={() => handleGuardar(false)}
        onGuardarYPublicar={() => handleGuardar(true)}
        onGuardarComoPlantilla={handleGuardarComoPlantilla}
      />

      <FlowDndContext>
        <div className="flex flex-1 overflow-hidden min-h-0">
          <BuilderSidebar tipo={template?.tipo} />

          <BuilderCanvas canvas={canvas} />

          <BuilderInspector soloLectura={soloLectura} templateName={template?.nombre ?? ""} templateKind={template?.tipo} onChangeKind={handleChangeKind} onRenameTemplate={handleRenameTemplate} />
        </div>
      </FlowDndContext>

      {/* Modal de Vista Previa Limpia / Impresión */}
      <TemplatePreviewDialog
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        nombreTemplate={template.nombre}
        tipo={template.tipo}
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