"use client"

import React, { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { sileo } from "sileo"
import { useRemoveOrArchiveTemplate } from "@/hooks/builderTemplate/use-delete-template"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { TEMPLATE_KINDS, templateKindOf } from "@/lib/builderTemplate/template-kind"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import DeleteDocumentDialog from "../builder/delete-document-dialog"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TamanoPagina, OrientacionPagina } from "@/types/builderTemplate/template-page"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Button } from "@workspace/ui/components/button"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import PageBandsFields from "./page-bands-fields"
import InspectorSection from "./inspector-section"
import InspectorLabel from "./inspector-label"
import { ArrowDownToLine, ArrowLeftToLine, ArrowRightToLine, ArrowUpToLine, Check, ChevronDown, FileText, Pencil, Trash2, Ruler, RectangleVertical, Type } from "lucide-react"

// All available fonts (shared between document-level and block-level selectors)
export const DOCUMENT_FONTS = [
    // Sans-serif
    { label: "Inter (predeterminada)", value: "Inter", category: "sans", google: true },
    { label: "Roboto", value: "Roboto", category: "sans", google: true },
    { label: "Lato", value: "Lato", category: "sans", google: true },
    { label: "Open Sans", value: "Open Sans", category: "sans", google: true },
    { label: "Nunito", value: "Nunito", category: "sans", google: true },
    { label: "Arial", value: "Arial", category: "sans", google: false },
    { label: "Verdana", value: "Verdana", category: "sans", google: false },
    { label: "Trebuchet MS", value: "Trebuchet MS", category: "sans", google: false },
    // Serif
    { label: "Merriweather", value: "Merriweather", category: "serif", google: true },
    { label: "Playfair Display", value: "Playfair Display", category: "serif", google: true },
    { label: "Source Serif 4", value: "Source Serif 4", category: "serif", google: true },
    { label: "Times New Roman", value: "Times New Roman", category: "serif", google: false },
    { label: "Georgia", value: "Georgia", category: "serif", google: false },
    { label: "Cambria", value: "Cambria", category: "serif", google: false },
    { label: "Garamond", value: "Garamond", category: "serif", google: false },
    // Monoespaciada
    { label: "IBM Plex Mono", value: "IBM Plex Mono", category: "mono", google: true },
    { label: "Courier New", value: "Courier New", category: "mono", google: false },
] as const

type DocumentFontValue = typeof DOCUMENT_FONTS[number]["value"]

export function injectGoogleFont(family: string) {
    if (family === "Inter") return // Inter is already loaded by the app
    const found = DOCUMENT_FONTS.find(f => f.value === family)
    if (!found || !found.google) return // system font, no need to inject
    const id = `gfont-${family.replace(/\s+/g, "-").toLowerCase()}`
    if (document.getElementById(id)) return
    const link = document.createElement("link")
    link.id = id
    link.rel = "stylesheet"
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}:wght@400;500;600;700&display=swap`
    document.head.appendChild(link)
}

/** Márgenes de uso común, en mm, para no tener que escribir los cuatro lados. */
const MARGIN_PRESETS = [
  { label: "Estrecho", value: 10 },
  { label: "Normal", value: 20 },
  { label: "Amplio", value: 30 },
] as const

interface DocumentSetupInspectorProps {
  soloLectura?: boolean
  templateName: string
  templateKind?: TemplateKind
  onChangeKind: (kind: TemplateKind) => void
  onRenameTemplate: (nombre: string) => void
}

export default function DocumentSetupInspector({ soloLectura = false, templateName, templateKind, onChangeKind, onRenameTemplate }: DocumentSetupInspectorProps) {
  const canvas = useTemplateBuilderStore((s) => s.canvas)
  const actualizarPage = useTemplateBuilderStore((s) => s.actualizarPage)

  const currentFont = (canvas.page.fontFamily ?? "Inter") as DocumentFontValue

  // Inject Google Font when font changes
  useEffect(() => {
    injectGoogleFont(currentFont)
  }, [currentFont])

  const handleFontChange = (font: string) => {
    injectGoogleFont(font)
    actualizarPage({ fontFamily: font })
  }

  const pageCount = useTemplateBuilderStore((s) => s.pageCount)
  const templateId = useTemplateBuilderStore((s) => s.templateId)
  const router = useRouter()
  const { nanoId: workspaceNanoId } = useParams<{ nanoId: string }>()
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editingName, setEditingName] = useState(false)
  const [draftName, setDraftName] = useState("")

  const startEditingName = () => {
    setDraftName(templateName)
    setEditingName(true)
  }

  const commitName = () => {
    const nombre = draftName.trim()
    if (nombre && nombre !== templateName) onRenameTemplate(nombre)
    setEditingName(false)
  }

  const removeTemplate = useRemoveOrArchiveTemplate()
  const handleDeleteDocument = async () => {
    if (!templateId) return
    try {
      const outcome = await removeTemplate.mutateAsync(templateId)
      if (outcome === "archived") {
        sileo.info({ title: "Documento archivado", description: "Ya tiene planeaciones, así que se archivó en lugar de eliminarse." })
      }
      router.push(`/w/${workspaceNanoId || ""}/forms`)
    } catch {
      sileo.error({ title: "No se pudo eliminar el documento", description: "Intenta nuevamente." })
    }
  }
  const page = canvas.page
  const margenes = page.margenes

  const handleMargenChange = (lado: keyof typeof margenes, valor: number) => {
    actualizarPage({ margenes: { ...margenes, [lado]: Math.max(0, valor) } })
  }

  const applyPreset = (value: number) => {
    actualizarPage({ margenes: { top: value, bottom: value, left: value, right: value } })
  }

  const activePreset = MARGIN_PRESETS.find(
    (p) => margenes.top === p.value && margenes.bottom === p.value && margenes.left === p.value && margenes.right === p.value
  )

  return (
    <div className="flex flex-col">
      <div className="mb-2 flex h-14 items-center justify-between gap-2 rounded-xl bg-primary/10 px-3">
        {editingName ? (
          <>
            <Input
              autoFocus
              value={draftName}
              onChange={(e) => setDraftName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitName()
                if (e.key === "Escape") setEditingName(false)
              }}
              onBlur={commitName}
              aria-label="Nombre del documento"
              className="min-w-0 flex-1 bg-background"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 shrink-0 text-primary hover:bg-primary/10 hover:text-primary"
              title="Guardar nombre"
              onMouseDown={(e) => e.preventDefault()}
              onClick={commitName}
            >
              <Check className="size-4" />
            </Button>
          </>
        ) : (
          <>
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-xs">
                <FileText className="size-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium leading-5 text-foreground" title={templateName}>
                  {templateName || "Documento"}
                </p>
                <div className="flex items-center gap-1 text-xs leading-4 text-muted-foreground">
                  <DropdownMenu>
                    <DropdownMenuTrigger disabled={soloLectura} className={cn("flex items-center gap-0.5 rounded-sm font-medium outline-none hover:underline focus-visible:underline", templateKindOf(templateKind).badgeClass.split(" ").filter((c) => c.startsWith("text-")).join(" "))} title="Cambiar tipo de documento">
                      {templateKindOf(templateKind).label}
                      {!soloLectura && <ChevronDown className="size-3" />}
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuRadioGroup value={templateKindOf(templateKind).value} onValueChange={(value) => onChangeKind(value as TemplateKind)}>
                        {TEMPLATE_KINDS.map((kind) => (
                          <DropdownMenuRadioItem key={kind.value} value={kind.value} className={kind.hoverClass}>
                            <kind.icon className="size-4" />
                            {kind.label}
                          </DropdownMenuRadioItem>
                        ))}
                      </DropdownMenuRadioGroup>
                    </DropdownMenuContent>
                  </DropdownMenu>
                  <span aria-hidden>·</span>
                  <span className="truncate">
                    {pageCount} {pageCount === 1 ? "página" : "páginas"}
                  </span>
                </div>
              </div>
            </div>
            {!soloLectura && <div className="flex shrink-0 items-center gap-1">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-muted-foreground hover:text-foreground"
                title="Editar nombre"
                onClick={startEditingName}
              >
                <Pencil className="size-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="size-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                title="Eliminar documento"
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 className="size-4" />
              </Button>
            </div>}
          </>
        )}
      </div>

      <DeleteDocumentDialog open={confirmDelete} onOpenChange={setConfirmDelete} name={templateName || "Documento"} onConfirm={handleDeleteDocument} isPending={removeTemplate.isPending} />

      <InspectorSection title="Página y formato">
        <div className="flex flex-col gap-1.5">
          <InspectorLabel icon={Ruler}>Tamaño de hoja</InspectorLabel>
          <Select value={page.tamano} onValueChange={(val) => actualizarPage({ tamano: val as TamanoPagina })}>
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="carta">Carta (216 × 279 mm)</SelectItem>
              <SelectItem value="a4">A4 (210 × 297 mm)</SelectItem>
              <SelectItem value="oficio">Oficio / Legal (216 × 330 mm)</SelectItem>
              <SelectItem value="circular">Circular / Media Carta (216 × 140 mm)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <InspectorLabel icon={RectangleVertical}>Orientación</InspectorLabel>
          <Select
            value={page.orientacion ?? "portrait"}
            onValueChange={(val) => actualizarPage({ orientacion: val as OrientacionPagina })}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="portrait">Vertical (Retrato)</SelectItem>
              <SelectItem value="landscape">Horizontal (Paisaje)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <InspectorLabel icon={Type}>Tipografía del documento</InspectorLabel>
          <Select value={currentFont} onValueChange={handleFontChange}>
            <SelectTrigger className="w-full" style={{ fontFamily: currentFont }}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <div className="px-2 py-1 text-xs font-medium text-muted-foreground">Sin serif</div>
              {DOCUMENT_FONTS.filter((f) => f.category === "sans").map((f) => (
                <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
              <div className="mt-1 border-t px-2 py-1 pt-2 text-xs font-medium text-muted-foreground">Serif</div>
              {DOCUMENT_FONTS.filter((f) => f.category === "serif").map((f) => (
                <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
              <div className="mt-1 border-t px-2 py-1 pt-2 text-xs font-medium text-muted-foreground">Monoespaciada</div>
              {DOCUMENT_FONTS.filter((f) => f.category === "mono").map((f) => (
                <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                  {f.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">Aplica a todo el documento.</p>
        </div>
      </InspectorSection>

      <InspectorSection title="Márgenes">
        <div className="grid grid-cols-3 gap-2">
          {MARGIN_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              variant={activePreset?.value === preset.value ? "secondary" : "outline"}
              className="h-8 px-2 text-sm"
              onClick={() => applyPreset(preset.value)}
            >
              {preset.label}
            </Button>
          ))}
        </div>

        <Collapsible defaultOpen={!activePreset}>
          <CollapsibleTrigger asChild>
            <Button
              type="button"
              variant={activePreset ? "outline" : "secondary"}
              className="group h-8 w-full justify-between px-2 text-sm"
            >
              Personalizado
              <ChevronDown className="size-4 text-muted-foreground transition-transform duration-200 group-data-[state=open]:rotate-180" />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="pt-2">
            <div className="flex flex-col gap-2">
              {(
                [
                  ["top", "Superior", ArrowUpToLine],
                  ["bottom", "Inferior", ArrowDownToLine],
                  ["left", "Izquierdo", ArrowLeftToLine],
                  ["right", "Derecho", ArrowRightToLine],
                ] as const
              ).map(([lado, label, Icon]) => (
                <div key={lado} className="flex items-center justify-between gap-2">
                  <InspectorLabel icon={Icon}>{label}</InspectorLabel>
                  <div className="flex items-center gap-1.5">
                    <Input
                      type="number"
                      min={0}
                      max={60}
                      value={margenes[lado]}
                      onChange={(e) => handleMargenChange(lado, Number(e.target.value) || 0)}
                      className="w-20 text-center"
                    />
                    <span className="text-xs text-muted-foreground">mm</span>
                  </div>
                </div>
              ))}
            </div>
          </CollapsibleContent>
        </Collapsible>
      </InspectorSection>

      <InspectorSection title="Encabezado y pie">
        <PageBandsFields />
      </InspectorSection>
    </div>
  )
}
