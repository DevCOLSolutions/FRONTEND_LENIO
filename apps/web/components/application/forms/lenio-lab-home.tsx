"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter, useSearchParams } from "next/navigation"
import { ArchiveRestore, ArrowRight, Download, ChevronDown, Clock, Copy, FolderOpen, MoreHorizontal, Plus, Trash2 } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import DeleteDocumentDialog from "../builderTemplates/builder/delete-document-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { FavoriteMenuItem } from "@/components/application/favorites/favorite-menu-item"
import { useCreateTemplate } from "@/hooks/builderTemplate/use-create-template"
import { useDownloadDocument } from "@/hooks/builderTemplate/use-download-document"
import { useDuplicateTemplate } from "@/hooks/builderTemplate/use-duplicate-template"
import { useRemoveOrArchiveTemplate, useUnarchiveTemplate } from "@/hooks/builderTemplate/use-delete-template"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useCanManageDocument } from "@/hooks/builderTemplate/use-document-permissions"
import { buildInitialDocument } from "@/lib/builderTemplate/initial-document"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { CATEGORY_BY_KIND, DEFAULT_TEMPLATE_KIND, TEMPLATE_KINDS, templateKindOf } from "@/lib/builderTemplate/template-kind"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { pickGreeting } from "@/lib/builderTemplate/lab-greetings"
import { LabConversationStorageService, type LabConversation } from "@/lib/builderTemplate/lab-conversation-storage-service"
import { LabHistoryPanel } from "./lab-history-panel"
import { useAuthStore } from "@/store/auth-store"
import LabComposer, { type ComposerSubmit } from "./lab-composer"
import ComposerGlow from "./composer-glow"
import { CreateFormatModal, type PageSetupConfig } from "./create-format-modal"
import type { FormTemplate, TemplateCategory } from "./types"

/** Ideas rápidas que rellenan el cuadro del asistente. */
const SUGGESTIONS: { label: string; kind: TemplateKind; prompt: string }[] = [
  { label: "Plan de clase", kind: "formato", prompt: "Un formato de plan de clase semanal con objetivos, actividades y evaluación" },
  { label: "Guía de laboratorio", kind: "guia", prompt: "Una guía de laboratorio con marco teórico, procedimiento y preguntas de análisis" },
  { label: "Taller con preguntas", kind: "taller", prompt: "Un taller de práctica con preguntas de selección, verdadero o falso y completar espacios" },
  { label: "Tarea para la casa", kind: "tarea", prompt: "Una tarea corta para la casa con instrucciones claras y espacio para responder" },
]

const RECENT_COUNT = 3
const PAGE_SIZE = 6

export function LenioLabHome() {
  const router = useRouter()
  const params = useParams()
  const searchParams = useSearchParams()
  const nanoId = (params?.nanoId as string) || "workspace-docente"

  const { data: templates, isSuccess: loaded } = useTemplates({ includeArchived: true })
  const canManage = useCanManageDocument()
  const allDocs = useMemo(() => (templates ?? []).map((t) => toFormTemplate(t, canManage(t.creadoPorId))), [templates, canManage])
  // Los archivados no entran en las tarjetas ni en los conteos: solo se ven en su propia lista.
  const formats = useMemo(() => allDocs.filter((f) => !f.archived), [allDocs])
  const archivedDocs = useMemo(() => allDocs.filter((f) => f.archived), [allDocs])
  const [archivedRequested, setArchivedRequested] = useState(false)
  // Si ya no queda ningún archivado, se vuelve solo a la lista normal.
  const showArchived = archivedRequested && archivedDocs.length > 0
  const createTemplate = useCreateTemplate()
  const duplicateTemplate = useDuplicateTemplate()
  const { download: downloadDocument } = useDownloadDocument()
  const removeTemplate = useRemoveOrArchiveTemplate()
  const unarchiveTemplate = useUnarchiveTemplate()
  const firstName = useAuthStore((state) => state.user?.firstName)
  const [greeting, setGreeting] = useState("")
  const [now, setNow] = useState<Date | null>(null)
  const [composerKey, setComposerKey] = useState(0)
  const [seed, setSeed] = useState<{ prompt: string; kind: TemplateKind; nonce: number } | null>(null)
  const [filter, setFilter] = useState<TemplateKind | "all">("all")
  const [showAll, setShowAll] = useState(false)
  const allRef = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(PAGE_SIZE)
  // Con ?crear=1 (por ejemplo desde Planeación) el modal de opciones se abre de una vez.
  const [modalOpen, setModalOpen] = useState(() => searchParams.get("crear") === "1")


  // El saludo se elige en el navegador y cambia con el día y el momento, no en cada recarga.
  useEffect(() => {
    if (!loaded) return
    const current = new Date()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la hora solo se conoce en el navegador
    setNow(current)
    setGreeting(pickGreeting({ date: current.toDateString(), hour: current.getHours(), name: firstName, hasDocs: formats.length > 0 }))
  }, [loaded, firstName, formats.length])

  const open = (fmt: FormTemplate) => router.push(`/w/${nanoId}/lab/${fmt.nanoId}`)

  const createDocument = async (name: string, kind: TemplateKind, description: string): Promise<string> => {
    const { template } = await createTemplate.mutateAsync({
      nombre: name,
      descripcion: description,
      categoria: CATEGORY_BY_KIND[kind],
      tipo: kind,
      generationStrategy: "unico",
      ...buildInitialDocument(),
    })
    router.push(`/w/${nanoId}/lab/${template.nanoId}`)
    return template.nanoId
  }

  const handleSend = async ({ prompt, kind, model, skills, attachments }: ComposerSubmit) => {
    const name = prompt.length > 60 ? `${prompt.slice(0, 57).trimEnd()}…` : prompt
    try {
      const documentNanoId = await createDocument(name, kind ?? DEFAULT_TEMPLATE_KIND, prompt)
      LabConversationStorageService.add({ title: name, prompt, kind, model, skills, attachments, documentNanoId })
      sileo.info({ title: "Documento creado", description: "El asistente aún no redacta el contenido: puedes armarlo en el lienzo." })
    } catch {
      sileo.error({ title: "No se pudo crear el documento", description: "Intenta nuevamente." })
    }
  }

  const openConversation = (conversation: LabConversation) => {
    if (!formats.some((f) => f.nanoId === conversation.documentNanoId)) {
      sileo.error({ title: "El documento ya no existe", description: "Se eliminó después de esta conversación." })
      return
    }
    router.push(`/w/${nanoId}/lab/${conversation.documentNanoId}`)
  }

  const handleCreateSubmit = async (config: PageSetupConfig) => {
    try {
      const { template } = await createTemplate.mutateAsync({
        nombre: config.title,
        descripcion: `Configurado en tamaño ${config.pageSize.toUpperCase()} (${config.orientation === "portrait" ? "vertical" : "horizontal"}).`,
        categoria: config.category,
        tipo: config.kind,
        generationStrategy: config.generationStrategy,
        ...buildInitialDocument({ pageSize: config.pageSize, orientation: config.orientation, margins: config.margins }),
      })
      setModalOpen(false)
      router.push(`/w/${nanoId}/lab/${template.nanoId}`)
    } catch {
      sileo.error({ title: "No se pudo crear el documento", description: "Intenta nuevamente." })
    }
  }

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
    try {
      await duplicateTemplate.mutateAsync(f.nanoId)
      sileo.success({ title: "Documento duplicado" })
    } catch {
      sileo.error({ title: "No se pudo duplicar el documento", description: "Intenta nuevamente." })
    }
  }
  const [toDelete, setToDelete] = useState<FormTemplate | null>(null)
  const restore = async (f: FormTemplate) => {
    try {
      await unarchiveTemplate.mutateAsync(f.nanoId)
      sileo.success({ title: "Documento restaurado", description: `«${f.title}» vuelve a estar disponible.` })
    } catch {
      sileo.error({ title: "No se pudo restaurar el documento", description: "Intenta nuevamente." })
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
  const remove = (f: FormTemplate) => setToDelete(f)
  const [featured, ...others] = formats
  const featuredKind = featured ? templateKindOf(featured.kind) : null

  const openAll = (kind: TemplateKind | "all" = "all") => {
    setFilter(kind)
    setVisible(PAGE_SIZE)
    setShowAll(true)
    requestAnimationFrame(() => allRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }))
  }

  return (
    <div className="flex">
    <LabHistoryPanel now={now} onNew={() => { setComposerKey((k) => k + 1); setSeed(null) }} onOpen={openConversation} />
    <div className="mx-auto flex min-h-[calc(100dvh-8rem)] w-full max-w-5xl min-w-0 flex-1 flex-col gap-6 px-6 pt-4 pb-12">
      {/* Saludo, tarjetas, atajos y chat: un solo bloque centrado */}
      <div className="flex flex-1 flex-col justify-center gap-6">
      {/* Saludo */}
      <section className="flex flex-col items-center gap-3 pb-6 text-center">
        <div aria-hidden="true" className="size-14 shrink-0 rounded-full bg-linear-to-br from-primary via-brand-yellow to-brand-orange opacity-90 shadow-lg shadow-primary/20" />
        <h1 className="min-h-20 max-w-2xl text-balance text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">{greeting}</h1>
      </section>

      {/* Tarjetas grandes: lo último que tienes */}
      {formats.length > 0 && (
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {/* Último editado */}
          {featured && featuredKind && (
            <button
              type="button"
              onClick={() => open(featured)}
              className="group flex h-40 cursor-pointer flex-col justify-between rounded-2xl bg-brand-ink p-4 text-left text-background shadow-md transition-transform hover:-translate-y-0.5"
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span className="text-xs text-background/70">Continúa donde lo dejaste</span>
                <Badge className="border-transparent bg-background/15 text-background">{featuredKind.label}</Badge>
              </div>
              <div className="flex min-w-0 flex-col gap-1">
                <h2 className="line-clamp-2 text-base font-semibold leading-snug">{featured.title}</h2>
                <span className="text-xs text-background/70">{now ? `Editado ${relativeDay(featured.updatedAt, now)}` : "\u00a0"}</span>
              </div>
              <span className="inline-flex items-center gap-1.5 self-start text-sm font-semibold text-brand-yellow">
                Abrir en el lienzo
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </button>
          )}

          {/* Recientes */}
          <div className="flex h-40 flex-col rounded-2xl border border-border bg-card p-4 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
              <Clock className="size-4 text-primary" />
              Recientes
            </h2>
            <ul className="flex flex-1 flex-col gap-1.5 overflow-hidden">
              {others.slice(0, RECENT_COUNT).map((fmt) => {
                const kind = templateKindOf(fmt.kind)
                return (
                  <li key={fmt.id}>
                    <button type="button" onClick={() => open(fmt)} className="flex w-full cursor-pointer items-center gap-2.5 text-left text-sm text-foreground/80 transition-colors hover:text-primary">
                      <kind.icon className="size-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{fmt.title}</span>
                    </button>
                  </li>
                )
              })}
              {others.length === 0 && <li className="text-sm text-muted-foreground">Cuando edites más documentos aparecerán aquí.</li>}
            </ul>
          </div>

          {/* Creados por clase */}
          <div className="flex h-40 flex-col rounded-2xl border border-border bg-card p-4 shadow-sm">
            <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-foreground">
              <FolderOpen className="size-4 text-primary" />
              Creados
            </h2>
            <ul className="flex flex-1 flex-wrap content-start gap-1.5">
              {TEMPLATE_KINDS.map((k) => (
                <li key={k.value}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        onClick={() => openAll(k.value)}
                        className={cn("inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-80", k.badgeClass)}
                  >
                        <k.icon className="size-3.5" />
                        {k.label}
                        <span className="font-semibold">{counts[k.value] ?? 0}</span>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom" className="max-w-60">
                      <div className="flex flex-col gap-1">
                        <p className="font-medium">{k.label}</p>
                        <p>{k.description}</p>
                        <p className="opacity-80">Úsalo: {k.useWhen}</p>
                      </div>
                    </TooltipContent>
                  </Tooltip>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-xs text-muted-foreground">
              <span>{formats.length} en total</span>
              <button type="button" onClick={() => openAll()} className="cursor-pointer font-medium text-primary hover:underline">
                Ver todos
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Atajos */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus className="size-4" />
          Crear en blanco
        </Button>
        {SUGGESTIONS.map((s) => {
          const kind = templateKindOf(s.kind)
          return (
            <Button key={s.label} type="button" variant="outline" onClick={() => setSeed({ prompt: s.prompt, kind: s.kind, nonce: Date.now() })}>
              <kind.icon className="size-4 text-muted-foreground" />
              {s.label}
            </Button>
          )
        })}
      </div>


        {/* Asistente */}
        <div className="relative isolate">
          <ComposerGlow />
          <LabComposer key={composerKey} onSubmit={handleSend} seed={seed} />
        </div>
      </div>

      {/* Todos los documentos: solo cuando se piden */}
      {showAll && (
        <section ref={allRef} className="flex scroll-mt-4 flex-col gap-3">
          <SectionHeader icon={<FolderOpen className="size-4 text-primary" />} title={showArchived ? "Documentos archivados" : "Tus documentos"} />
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
            <p className="rounded-xl border border-dashed border-border py-8 text-center text-sm text-muted-foreground">{showArchived ? "No hay documentos archivados de esta clase." : "No hay documentos de esta clase todavía."}</p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {organized.slice(0, visible).map((fmt) => (
                  <DocumentCard key={fmt.id} fmt={fmt} onOpen={open} onDuplicate={duplicate} onDownload={(f) => downloadDocument(f.nanoId, f.title)} onDelete={remove} onRestore={restore} />
                ))}
              </div>
              {organized.length > visible && <ShowMore label={`Ver ${Math.min(PAGE_SIZE, organized.length - visible)} más`} onClick={() => setVisible((v) => v + PAGE_SIZE)} />}
            </>
          )}
        </section>
      )}

      <DeleteDocumentDialog
        open={toDelete !== null}
        onOpenChange={(next) => { if (!next) setToDelete(null) }}
        name={toDelete?.title ?? ""}
        onConfirm={confirmRemove}
      />
      <CreateFormatModal isOpen={modalOpen} onClose={closeModal} onSubmit={handleCreateSubmit} />
    </div>
    </div>
  )
}

/** Fechas ISO (2026-07-01) como "1 jul 2026"; si el valor no es una fecha se deja tal cual. */
function formatDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value
  return new Date(`${value.slice(0, 10)}T12:00:00`).toLocaleDateString("es", { day: "numeric", month: "short", year: "numeric" })
}

/** "hoy", "ayer", "hace 3 días"… a partir de una fecha ISO; si no es una fecha se deja tal cual. */
function relativeDay(value: string, now: Date) {
  if (!/^\d{4}-\d{2}-\d{2}/.test(value)) return value.toLowerCase()
  const then = new Date(`${value.slice(0, 10)}T12:00:00`)
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const days = Math.round((today.getTime() - then.getTime()) / 86_400_000)
  if (days <= 0) return "hoy"
  if (days === 1) return "ayer"
  if (days < 7) return `hace ${days} días`
  if (days < 30) return `hace ${Math.floor(days / 7)} ${Math.floor(days / 7) === 1 ? "semana" : "semanas"}`
  if (days < 365) return `hace ${Math.floor(days / 30)} ${Math.floor(days / 30) === 1 ? "mes" : "meses"}`
  return `hace ${Math.floor(days / 365)} ${Math.floor(days / 365) === 1 ? "año" : "años"}`
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
    </div>
  )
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
            <FavoriteMenuItem type="document-template" targetPublicId={fmt.nanoId} name={fmt.title} />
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
        <p className="mt-1 line-clamp-2 min-h-8 text-xs text-muted-foreground">{fmt.description}</p>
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
  }
}
