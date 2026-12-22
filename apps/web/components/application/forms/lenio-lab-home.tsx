"use client"

import { useMemo, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { LenioLabIcon } from "@/components/application/icons/lenio-lab-icon"
import { ArchiveRestore, ChevronDown, Copy, Download, MoreHorizontal, Plus, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { getApiErrorMessage } from "@/lib/api/translator"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import DeleteDocumentDialog from "../builderTemplates/builder/delete-document-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { FavoriteMenuItem } from "@/components/application/favorites/favorite-menu-item"
import { useDownloadDocument } from "@/hooks/builderTemplate/use-download-document"
import { useDuplicateTemplate } from "@/hooks/builderTemplate/use-duplicate-template"
import { useRemoveOrArchiveTemplate, useUnarchiveTemplate } from "@/hooks/builderTemplate/use-delete-template"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useMinimumLoader } from "@/components/application/icons/lenio-lab-loader"
import { useCanManageDocument } from "@/hooks/builderTemplate/use-document-permissions"
import { useLabCreate } from "@/hooks/builderTemplate/use-lab-create"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { TEMPLATE_KINDS, templateKindOf } from "@/lib/builderTemplate/template-kind"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { ListEmptyState } from "@/components/application/layouts/list-empty-state"
import { CreateFormatModal } from "./create-format-modal"
import type { FormTemplate, TemplateCategory } from "./types"
import { FirstTimeHint } from "@/components/application/workspace/first-time-hint"

const PAGE_SIZE = 12

/** Lenio Lab: título y todos los documentos, siempre en cuadrícula y con pocos detalles. */
export function LenioLabHome() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const nanoId = (params?.nanoId as string) || "workspace-docente"

  const { data: templates, isLoading: loadingTemplates } = useTemplates({ includeArchived: true })
  const showLoader = useMinimumLoader(loadingTemplates)
  const canManage = useCanManageDocument()
  const { createFromConfig } = useLabCreate()
  const duplicateTemplate = useDuplicateTemplate()
  const { download: downloadDocument } = useDownloadDocument()
  const removeTemplate = useRemoveOrArchiveTemplate()
  const unarchiveTemplate = useUnarchiveTemplate()

  const allDocs = useMemo(() => (templates ?? []).map((t) => toFormTemplate(t, canManage(t.creadoPorId))), [templates, canManage])
  // Los archivados no entran en los conteos: solo se ven en su propia lista.
  const formats = useMemo(() => allDocs.filter((f) => !f.archived), [allDocs])
  const archivedDocs = useMemo(() => allDocs.filter((f) => f.archived), [allDocs])
  const [archivedRequested, setArchivedRequested] = useState(false)
  // Si ya no queda ningún archivado, se vuelve solo a la lista normal.
  const showArchived = archivedRequested && archivedDocs.length > 0

  // Con ?tipo=taller (desde la portada) la lista abre ya filtrada.
  const [filter, setFilter] = useState<TemplateKind | "all">(() => {
    const tipo = searchParams.get("tipo")
    return TEMPLATE_KINDS.some((k) => k.value === tipo) ? (tipo as TemplateKind) : "all"
  })
  const [visible, setVisible] = useState(PAGE_SIZE)
  // Con ?crear=1 (por ejemplo desde Planeación) el modal de opciones se abre de una vez.
  const [modalOpen, setModalOpen] = useState(() => searchParams.get("crear") === "1")
  const [toDelete, setToDelete] = useState<FormTemplate | null>(null)

  const open = (fmt: FormTemplate) => router.push(`/w/${nanoId}/lab/${fmt.nanoId}`)

  const closeModal = () => {
    setModalOpen(false)
    if (searchParams.get("crear") === "1") router.replace(`/w/${nanoId}/lab`)
  }

  const counts = useMemo(() => {
    const byKind: Record<string, number> = { all: formats.length }
    for (const f of formats) byKind[templateKindOf(f.kind).value] = (byKind[templateKindOf(f.kind).value] ?? 0) + 1
    return byKind
  }, [formats])

  const organized = useMemo(
    () => (showArchived ? archivedDocs : formats).filter((f) => filter === "all" || templateKindOf(f.kind).value === filter),
    [formats, archivedDocs, showArchived, filter]
  )

  const duplicate = async (f: FormTemplate) => {
    if (duplicateTemplate.isPending) return
    try {
      await duplicateTemplate.mutateAsync(f.nanoId)
      sileo.success({ title: "Documento duplicado" })
    } catch (err) {
      sileo.error({ title: "No se pudo duplicar el documento", description: getApiErrorMessage(err, "Intenta nuevamente.") })
    }
  }
  const restore = async (f: FormTemplate) => {
    try {
      await unarchiveTemplate.mutateAsync(f.nanoId)
      sileo.success({ title: "Documento restaurado", description: `«${f.title}» vuelve a estar disponible.` })
    } catch (err) {
      sileo.error({ title: "No se pudo restaurar el documento", description: getApiErrorMessage(err, "Intenta nuevamente.") })
    }
  }
  const confirmRemove = async () => {
    if (!toDelete) return
    const target = toDelete
    setToDelete(null)
    try {
      const outcome = await removeTemplate.mutateAsync(target.nanoId)
      if (outcome === "archived") sileo.info({ title: "Documento archivado", description: "Ya tiene planeaciones, así que se archivó en lugar de eliminarse." })
    } catch {
      sileo.error({ title: "No se pudo eliminar el documento", description: "Intenta nuevamente." })
    }
  }

  if (showLoader) {
    return <LenioLoader area="lab" />
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl min-w-0 flex-col gap-6 px-6 pt-6 pb-12">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Lenio Lab</h1>
          <p className="text-sm text-muted-foreground">Tus formatos, guías, talleres y tareas.</p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus className="size-4" />
          Nuevo documento
        </Button>
      </header>

      <FirstTimeHint hint="lab" title="Crea tu primer formato">
        Elige «Nuevo documento», define el tamaño de página y arma tu instrumento en el lienzo: planes de clase, guías, talleres o tareas.
      </FirstTimeHint>

      <div className="flex flex-wrap items-center gap-2">
        {[{ value: "all" as const, label: "Todos" }, ...TEMPLATE_KINDS].map((k) => (
          <button
            key={k.value}
            type="button"
            onClick={() => {
              setFilter(k.value)
              setVisible(PAGE_SIZE)
            }}
            className={cn(
              "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors",
              filter === k.value ? "border-primary/30 bg-primary/10 font-medium text-primary" : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {k.label}
            <span className="text-xs opacity-70">{counts[k.value] ?? 0}</span>
          </button>
        ))}
        {archivedDocs.length > 0 && (
          <button
            type="button"
            aria-pressed={showArchived}
            onClick={() => {
              setArchivedRequested((v) => !v)
              setVisible(PAGE_SIZE)
            }}
            className={cn(
              "ml-auto inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-sm transition-colors",
              showArchived ? "border-primary/30 bg-primary/10 font-medium text-primary" : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            Archivados
            <span className="text-xs opacity-70">{archivedDocs.length}</span>
          </button>
        )}
      </div>

      {organized.length === 0 ? (
        <ListEmptyState
          illustration={<LenioLabIcon className="size-10" />}
          title={showArchived ? "No hay documentos archivados" : filter === "all" ? "Aún no tienes documentos" : "No hay documentos de esta clase"}
          description={filter === "all" && !showArchived ? "Crea el primero con “Nuevo documento”." : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {organized.slice(0, visible).map((fmt) => (
              <DocumentCard key={fmt.id} fmt={fmt} onOpen={open} onDuplicate={duplicate} onDownload={(f) => downloadDocument(f.nanoId, f.title)} onDelete={setToDelete} onRestore={restore} />
            ))}
          </div>
          {organized.length > visible && <ShowMore label={`Ver ${Math.min(PAGE_SIZE, organized.length - visible)} más`} onClick={() => setVisible((v) => v + PAGE_SIZE)} />}
        </>
      )}

      <DeleteDocumentDialog
        open={toDelete !== null}
        onOpenChange={(next) => { if (!next) setToDelete(null) }}
        name={toDelete?.title ?? ""}
        onConfirm={confirmRemove}
      />
      <CreateFormatModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSubmit={async (config) => {
          if (await createFromConfig(config)) closeModal()
        }}
      />
    </div>
  )
}

/** Fechas ISO (2026-07-01) como "1 jul 2026"; si el valor no es una fecha se deja tal cual. */
function formatDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })
}

function ShowMore({ onClick, expanded, label }: { onClick: () => void; expanded?: boolean; label?: string }) {
  return (
    <Button type="button" variant="ghost" size="sm" className="self-start gap-1.5 text-muted-foreground" onClick={onClick}>
      <ChevronDown className={cn("size-4 transition-transform", expanded && "rotate-180")} />
      {label ?? (expanded ? "Ver menos" : "Ver más")}
    </Button>
  )
}

interface DocumentCardProps {
  fmt: FormTemplate
  onOpen: (fmt: FormTemplate) => void
  onDuplicate: (fmt: FormTemplate) => void
  onDownload: (fmt: FormTemplate) => void
  onDelete: (fmt: FormTemplate) => void
  onRestore: (fmt: FormTemplate) => void
}

function DocumentCard({ fmt, onOpen, onDuplicate, onDownload, onDelete, onRestore }: DocumentCardProps) {
  const kind = templateKindOf(fmt.kind)
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onOpen(fmt)}
      onKeyDown={(e) => e.key === "Enter" && onOpen(fmt)}
      className="group flex cursor-pointer flex-col gap-3 rounded-2xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className={cn("flex size-9 items-center justify-center rounded-xl", kind.badgeClass)}>
          <kind.icon className="size-4.5" />
        </span>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="size-8 text-muted-foreground" onClick={(e) => e.stopPropagation()}>
              <MoreHorizontal className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" onClick={(e) => e.stopPropagation()}>
            {fmt.archived && fmt.canManage && (
              <DropdownMenuItem onClick={() => onRestore(fmt)}>
                <ArchiveRestore className="size-4" />
                Restaurar
              </DropdownMenuItem>
            )}
            {fmt.repositoryNodeId && <FavoriteMenuItem type="repository-node" targetPublicId={fmt.repositoryNodeId} name={fmt.title} />}
            <DropdownMenuItem onClick={() => onDuplicate(fmt)}>
              <Copy className="size-4" />
              Duplicar
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onDownload(fmt)}>
              <Download className="size-4" />
              Descargar .lenio
            </DropdownMenuItem>
            {fmt.canManage && (
              <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => onDelete(fmt)}>
                <Trash2 className="size-4" />
                Eliminar
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-foreground transition-colors group-hover:text-primary" title={fmt.title}>
          {fmt.title}
        </h3>
      </div>
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <Badge variant="secondary" className={cn("border-transparent", kind.badgeClass)}>
          {kind.label}
        </Badge>
        <span>{fmt.archived ? "Archivado" : fmt.canManage === false ? "Solo lectura" : formatDate(fmt.updatedAt)}</span>
      </div>
    </div>
  )
}

const CATEGORY_LABELS: Record<TemplateCategory, string> = {
  plan_clase: "Académica",
  rubrica: "Evaluación",
  guia_taller: "Académica",
  examen: "Evaluación",
  informe: "Institucionales",
  institucional: "Institucionales",
  comunicacion: "Comunicaciones",
  administrativa: "Administrativas",
}

/** Documento del servidor como tarjeta de la página de inicio. */
function toFormTemplate(t: DocumentSummary, canManage: boolean): FormTemplate {
  const category = (t.categoria as TemplateCategory) || "plan_clase"
  return {
    id: t.id,
    nanoId: t.nanoId,
    title: t.nombre,
    description: t.descripcion ?? "",
    category,
    categoryLabel: CATEGORY_LABELS[category] ?? "Formato",
    generationStrategy: t.generationStrategy,
    kind: t.tipo ?? "formato",
    status: t.tienePublicada ? "publicado" : "borrador",
    author: t.creadoPor,
    courseName: "General",
    createdAt: t.creadoEn.split("T")[0]!,
    updatedAt: t.modificadoEn.split("T")[0]!,
    isInstitutional: false,
    canManage,
    archived: t.archivado,
    repositoryNodeId: t.nodoRepositorioId,
  }
}
