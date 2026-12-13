"use client"

import React, { useEffect } from "react"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TamanoPagina, OrientacionPagina } from "@/types/builderTemplate/template-page"
import { TemplateGenerationStrategy, Frecuencia } from "@/types/builderTemplate/template"
import { useTemplate } from "@/hooks/builderTemplate/use-template"
import { useUpdateTemplate } from "@/hooks/builderTemplate/use-update-template"
import { TemplateStorageService } from "@/lib/builderTemplate/template-storage-service"
import { Label } from "@workspace/ui/components/label"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { Grid, SlidersHorizontal, CalendarSync, FileCheck, Megaphone, Type } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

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

function injectGoogleFont(family: string) {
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

export default function DocumentSetupInspector() {
  const canvas = useTemplateBuilderStore((s) => s.canvas)
  const actualizarPage = useTemplateBuilderStore((s) => s.actualizarPage)
  const showGrid = useTemplateBuilderStore((s) => s.showGrid)
  const toggleGrid = useTemplateBuilderStore((s) => s.toggleGrid)
  const templateId = useTemplateBuilderStore((s) => s.templateId)

  const currentFont = (canvas.page.fontFamily ?? "Inter") as DocumentFontValue

  // Inject Google Font when font changes
  useEffect(() => {
    injectGoogleFont(currentFont)
  }, [currentFont])

  const handleFontChange = (font: string) => {
    injectGoogleFont(font)
    actualizarPage({ fontFamily: font })
  }

  const { data: template } = useTemplate(templateId ?? "")
  const updateTemplateMutation = useUpdateTemplate()

  const currentStrategy: TemplateGenerationStrategy = template?.generationStrategy ?? "periodico"
  const currentFrecuencia: Frecuencia = (template?.frecuencia as Frecuencia) ?? "semanal"

  const handleStrategyChange = (newStrategy: TemplateGenerationStrategy) => {
    if (!template) return
    const newFrecuencia = newStrategy === "periodico" ? currentFrecuencia : undefined
    TemplateStorageService.updateTemplate(template.nanoId, {
      generationStrategy: newStrategy,
      frecuencia: newFrecuencia,
    })
    updateTemplateMutation.mutate({
      nanoId: template.nanoId,
      data: {
        generationStrategy: newStrategy,
        frecuencia: newFrecuencia,
      },
    })
  }

  const handleFrecuenciaChange = (newFrec: Frecuencia) => {
    if (!template) return
    TemplateStorageService.updateTemplate(template.nanoId, {
      frecuencia: newFrec,
    })
    updateTemplateMutation.mutate({
      nanoId: template.nanoId,
      data: {
        frecuencia: newFrec,
      },
    })
  }

  const page = canvas.page
  const margenes = page.margenes

  const handleTamanoChange = (val: string) => {
    actualizarPage({ tamano: val as TamanoPagina })
  }

  const handleOrientacionChange = (val: string) => {
    actualizarPage({ orientacion: val as OrientacionPagina })
  }

  const handleMargenChange = (lado: keyof typeof margenes, valor: number) => {
    actualizarPage({
      margenes: {
        ...margenes,
        [lado]: Math.max(0, valor),
      },
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
          <SlidersHorizontal className="size-3.5 text-primary" />
          Configuración del Documento
        </div>
        <p className="text-[11px] text-muted-foreground mt-0.5">
          Ajusta las propiedades globales del lienzo y la página.
        </p>
      </div>

      <hr />

      {/* Tipografía Global */}
      <div className="flex flex-col gap-2">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide flex items-center gap-1">
          <Type className="size-3" />
          Tipografía del Documento
        </p>
        <Select value={currentFont} onValueChange={handleFontChange}>
          <SelectTrigger className="" style={{ fontFamily: currentFont }}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground uppercase tracking-wide">Sin serif</div>
            {DOCUMENT_FONTS.filter(f => f.category === "sans").map(f => (
              <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
              </SelectItem>
            ))}
            <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground uppercase tracking-wide border-t mt-1 pt-2">Serif</div>
            {DOCUMENT_FONTS.filter(f => f.category === "serif").map(f => (
              <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
              </SelectItem>
            ))}
            <div className="px-2 py-1 text-[10px] font-medium text-muted-foreground uppercase tracking-wide border-t mt-1 pt-2">Monoespaciada</div>
            {DOCUMENT_FONTS.filter(f => f.category === "mono").map(f => (
              <SelectItem key={f.value} value={f.value} style={{ fontFamily: f.value }}>
                {f.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <p className="text-[10px] text-muted-foreground">Aplica a todo el documento.</p>
      </div>

      <hr />

      {/* Propósito del Formato (Estrategia de diligenciamiento) */}
      {template && (
        <div className="flex flex-col gap-3">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
            Propósito del Formato
          </p>

          <div className="flex flex-col gap-2">
            {/* Opción 1: Periódico */}
            <div
              onClick={() => handleStrategyChange("periodico")}
              className={cn(
                "p-2.5 rounded-lg border text-left cursor-pointer transition-all",
                currentStrategy === "periodico"
                  ? "border-amber-500/60 bg-amber-50/50 shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              )}
            >
              <div className="flex items-center gap-2">
                <CalendarSync
                  className={cn(
                    "size-3.5",
                    currentStrategy === "periodico" ? "text-amber-600" : "text-slate-400"
                  )}
                />
                <span className="text-xs font-semibold text-slate-900">Periódico / Cíclico</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-snug">
                Se diligencia de forma recurrente según el calendario académico. Ej: planeaciones, bitácoras.
              </p>
            </div>

            {/* Selector de frecuencia si es periódico */}
            {currentStrategy === "periodico" && (
              <div className="pl-3 py-1 flex flex-col gap-1 border-l-2 border-amber-300">
                <Label className="text-[11px] text-amber-900 font-medium">Frecuencia del ciclo</Label>
                <Select
                  value={currentFrecuencia}
                  onValueChange={(v) => handleFrecuenciaChange(v as Frecuencia)}
                >
                  <SelectTrigger className="bg-white border-amber-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="semanal">Semanal</SelectItem>
                    <SelectItem value="quincenal">Quincenal</SelectItem>
                    <SelectItem value="mensual">Mensual</SelectItem>
                    <SelectItem value="por_periodo">Por período académico</SelectItem>
                    <SelectItem value="anual">Anual</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Opción 2: Único */}
            <div
              onClick={() => handleStrategyChange("unico")}
              className={cn(
                "p-2.5 rounded-lg border text-left cursor-pointer transition-all",
                currentStrategy === "unico"
                  ? "border-blue-500/60 bg-blue-50/50 shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              )}
            >
              <div className="flex items-center gap-2">
                <FileCheck
                  className={cn(
                    "size-3.5",
                    currentStrategy === "unico" ? "text-blue-600" : "text-slate-400"
                  )}
                />
                <span className="text-xs font-semibold text-slate-900">Diligenciamiento Único</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-snug">
                Se diligencia una sola vez por caso o estudiante. Ej: actas de grado, fichas de remisión, diagnósticos.
              </p>
            </div>

            {/* Opción 3: Informativo */}
            <div
              onClick={() => handleStrategyChange("informativo")}
              className={cn(
                "p-2.5 rounded-lg border text-left cursor-pointer transition-all",
                currentStrategy === "informativo"
                  ? "border-purple-500/60 bg-purple-50/50 shadow-2xs"
                  : "border-slate-200 bg-white hover:border-slate-300"
              )}
            >
              <div className="flex items-center gap-2">
                <Megaphone
                  className={cn(
                    "size-3.5",
                    currentStrategy === "informativo" ? "text-purple-600" : "text-slate-400"
                  )}
                />
                <span className="text-xs font-semibold text-slate-900">Informativo / Circular</span>
              </div>
              <p className="text-[10px] text-muted-foreground mt-1 leading-snug">
                Solo lectura o comunicación oficial sin campos editables recurrentes. Ej: circulares, instructivos.
              </p>
            </div>
          </div>

          <hr />
        </div>
      )}

      {/* Tamaño y orientación */}
      <div className="flex flex-col gap-3">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
          Página y Formato
        </p>

        <div className="flex flex-col gap-1">
          <Label className="text-xs">Tamaño de hoja</Label>
          <Select value={page.tamano} onValueChange={handleTamanoChange}>
            <SelectTrigger className="">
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

        <div className="flex flex-col gap-1">
          <Label className="text-xs">Orientación</Label>
          <Select
            value={page.orientacion ?? "portrait"}
            onValueChange={handleOrientacionChange}
          >
            <SelectTrigger className="">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="portrait">Vertical (Retrato)</SelectItem>
              <SelectItem value="landscape">Horizontal (Paisaje)</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <hr />

      {/* Márgenes */}
      <div className="flex flex-col gap-3">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
          Márgenes (mm)
        </p>

        <div className="grid grid-cols-2 gap-2">
          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Superior</Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={margenes.top}
              onChange={(e) => handleMargenChange("top", Number(e.target.value) || 0)}
              className="text-center"
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Inferior</Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={margenes.bottom}
              onChange={(e) => handleMargenChange("bottom", Number(e.target.value) || 0)}
              className="text-center"
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Izquierdo</Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={margenes.left}
              onChange={(e) => handleMargenChange("left", Number(e.target.value) || 0)}
              className="text-center"
            />
          </div>

          <div className="flex flex-col gap-1">
            <Label className="text-[11px] text-muted-foreground">Derecho</Label>
            <Input
              type="number"
              min={0}
              max={60}
              value={margenes.right}
              onChange={(e) => handleMargenChange("right", Number(e.target.value) || 0)}
              className="text-center"
            />
          </div>
        </div>
      </div>

      <hr />

      {/* Cuadrícula */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Grid className="size-4 text-muted-foreground" />
          <Label className="text-xs">Cuadrícula visible</Label>
        </div>
        <Switch checked={showGrid} onCheckedChange={toggleGrid} />
      </div>
    </div>
  )
}
