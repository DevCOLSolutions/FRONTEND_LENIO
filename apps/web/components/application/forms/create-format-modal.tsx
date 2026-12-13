"use client"

import React, { useState, useEffect } from "react"
import { TemplateCategory, TemplateGenerationStrategy, Frecuencia } from "./types"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { FileText, RectangleVertical, RectangleHorizontal, Check, CalendarSync, FileCheck, Megaphone } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

export interface PageSetupConfig {
  title: string
  category: TemplateCategory
  generationStrategy: TemplateGenerationStrategy
  frecuencia?: Frecuencia
  pageSize: "carta" | "a4" | "oficio" | "circular"
  orientation: "portrait" | "landscape"
  marginPreset: "estandar" | "estrecho" | "ancho" | "personalizado"
  margins: {
    top: number
    bottom: number
    left: number
    right: number
  }
}

interface CreateFormatModalProps {
  isOpen: boolean
  onClose: () => void
  initialCategory?: TemplateCategory | "blank" | null
  isAiGenerated?: boolean
  onSubmit: (config: PageSetupConfig) => void
}

export const CreateFormatModal: React.FC<CreateFormatModalProps> = ({
  isOpen,
  onClose,
  initialCategory,
  isAiGenerated,
  onSubmit,
}) => {
  const [title, setTitle] = useState("")
  const [category, setCategory] = useState<TemplateCategory>("plan_clase")
  const [generationStrategy, setGenerationStrategy] = useState<TemplateGenerationStrategy>("periodico")
  const [frecuencia, setFrecuencia] = useState<Frecuencia>("semanal")
  const [pageSize, setPageSize] = useState<"carta" | "a4" | "oficio" | "circular">("carta")
  const [orientation, setOrientation] = useState<"portrait" | "landscape">("portrait")
  const [marginPreset, setMarginPreset] = useState<"estandar" | "estrecho" | "ancho" | "personalizado">("estandar")
  const [customMargins, setCustomMargins] = useState({ top: 20, bottom: 20, left: 20, right: 20 })

  useEffect(() => {
    if (initialCategory && initialCategory !== "blank") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- inicializa el formulario al abrir el modal
      setCategory(initialCategory)
      const labels: Record<TemplateCategory, string> = {
        plan_clase: "Plan de Clase",
        rubrica: "Rúbrica de Evaluación",
        guia_taller: "Guía de Trabajo",
        examen: "Examen / Evaluación",
        informe: "Informe Pedagógico",
        institucional: "Documento Institucional",
        comunicacion: "Comunicado Institucional",
        administrativa: "Acta Administrativa",
      }
      setTitle(`Nuevo ${labels[initialCategory] || "Formato"}`)

      if (initialCategory === "plan_clase") {
        setGenerationStrategy("periodico")
        setFrecuencia("semanal")
      } else if (initialCategory === "informe") {
        setGenerationStrategy("informativo")
      } else {
        setGenerationStrategy("unico")
      }
    } else if (isAiGenerated) {
      setTitle("Formato Pedagógico con IA")
      setGenerationStrategy("periodico")
    } else {
      setTitle("Nuevo Formato en Blanco")
      setGenerationStrategy("unico")
    }
  }, [initialCategory, isAiGenerated, isOpen])

  const getEffectiveMargins = () => {
    switch (marginPreset) {
      case "estrecho":
        return { top: 12.7, bottom: 12.7, left: 12.7, right: 12.7 }
      case "ancho":
        return { top: 31.8, bottom: 31.8, left: 25.4, right: 25.4 }
      case "personalizado":
        return customMargins
      default:
        return { top: 20, bottom: 20, left: 20, right: 20 }
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title: title.trim(),
      category,
      generationStrategy,
      frecuencia: generationStrategy === "periodico" ? frecuencia : undefined,
      pageSize,
      orientation,
      marginPreset,
      margins: getEffectiveMargins(),
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg bg-white border border-border shadow-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="h-5 w-5 text-indigo-600" /> Configuración Inicial del Formato
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-500">
            Establece el propósito, periodicidad y formato de hoja antes de abrir el lienzo.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Título & Categoría */}
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">Nombre del formato</Label>
              <Input
                required
                placeholder="Ej. Planeación Semanal de Matemáticas"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-slate-50 border-slate-200"
              />
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold text-slate-700">Categoría académica</Label>
              <Select value={category} onValueChange={(val) => setCategory(val as TemplateCategory)}>
                <SelectTrigger className="bg-slate-50 border-slate-200">
                  <SelectValue placeholder="Seleccionar categoría" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="plan_clase">Plan de Clase</SelectItem>
                  <SelectItem value="rubrica">Rúbrica de Evaluación</SelectItem>
                  <SelectItem value="guia_taller">Guía de Trabajo / Taller</SelectItem>
                  <SelectItem value="examen">Examen / Evaluación</SelectItem>
                  <SelectItem value="informe">Informe Pedagógico / Circular</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Propósito / Estrategia de Diligenciamiento */}
          <div className="space-y-2 pt-1 border-t border-slate-100">
            <div>
              <Label className="text-xs font-semibold text-slate-800">Finalidad y Diligenciamiento</Label>
              <p className="text-[11px] text-slate-500">¿Cómo se utilizará este formato en la institución?</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setGenerationStrategy("periodico")}
                className={cn(
                  "p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between gap-1.5",
                  generationStrategy === "periodico"
                    ? "border-amber-500 bg-amber-50/60 ring-1 ring-amber-500"
                    : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/70"
                )}
              >
                <div className="flex items-center gap-1.5 text-amber-700">
                  <CalendarSync className="size-3.5" />
                  <span className="text-xs font-semibold">Periódico</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-tight">
                  Se llena recurrentemente (ej. semanal o por periodo).
                </p>
              </button>

              <button
                type="button"
                onClick={() => setGenerationStrategy("unico")}
                className={cn(
                  "p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between gap-1.5",
                  generationStrategy === "unico"
                    ? "border-blue-500 bg-blue-50/60 ring-1 ring-blue-500"
                    : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/70"
                )}
              >
                <div className="flex items-center gap-1.5 text-blue-700">
                  <FileCheck className="size-3.5" />
                  <span className="text-xs font-semibold">Único</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-tight">
                  Se diligencia 1 sola vez por evento o estudiante.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setGenerationStrategy("informativo")}
                className={cn(
                  "p-2.5 rounded-lg border text-left transition-all flex flex-col justify-between gap-1.5",
                  generationStrategy === "informativo"
                    ? "border-purple-500 bg-purple-50/60 ring-1 ring-purple-500"
                    : "border-slate-200 bg-slate-50/50 hover:bg-slate-100/70"
                )}
              >
                <div className="flex items-center gap-1.5 text-purple-700">
                  <Megaphone className="size-3.5" />
                  <span className="text-xs font-semibold">Informativo</span>
                </div>
                <p className="text-[10px] text-slate-600 leading-tight">
                  Solo lectura o difusión (circulares, avisos).
                </p>
              </button>
            </div>

            {/* Selector de frecuencia si es periódico */}
            {generationStrategy === "periodico" && (
              <div className="flex items-center gap-3 p-2 bg-amber-50/40 rounded-lg border border-amber-200/60 mt-1">
                <Label className="text-xs font-medium text-amber-900 shrink-0">Frecuencia de entrega:</Label>
                <Select value={frecuencia} onValueChange={(val) => setFrecuencia(val as Frecuencia)}>
                  <SelectTrigger className="bg-white border-amber-200">
                    <SelectValue placeholder="Frecuencia" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectItem value="semanal">Semanal (por semana lectiva)</SelectItem>
                    <SelectItem value="mensual">Mensual</SelectItem>
                    <SelectItem value="bimestral">Por Periodo Académico</SelectItem>
                    <SelectItem value="personalizada">Personalizada</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* Tamaño de la Hoja */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Tamaño de la hoja</Label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setPageSize("carta")}
                className={cn(
                  "p-2.5 rounded-lg border text-xs font-medium text-center transition-all flex flex-col items-center gap-1",
                  pageSize === "carta"
                    ? "border-slate-900 bg-slate-900 text-white font-semibold shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <span>Carta</span>
                <span className="text-[10px] opacity-70">215.9 x 279.4 mm</span>
              </button>

              <button
                type="button"
                onClick={() => setPageSize("a4")}
                className={cn(
                  "p-2.5 rounded-lg border text-xs font-medium text-center transition-all flex flex-col items-center gap-1",
                  pageSize === "a4"
                    ? "border-slate-900 bg-slate-900 text-white font-semibold shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <span>A4</span>
                <span className="text-[10px] opacity-70">210 x 297 mm</span>
              </button>

              <button
                type="button"
                onClick={() => setPageSize("oficio")}
                className={cn(
                  "p-2.5 rounded-lg border text-xs font-medium text-center transition-all flex flex-col items-center gap-1",
                  pageSize === "oficio"
                    ? "border-slate-900 bg-slate-900 text-white font-semibold shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <span>Oficio</span>
                <span className="text-[10px] opacity-70">215.9 x 355.6 mm</span>
              </button>

              <button
                type="button"
                onClick={() => setPageSize("circular")}
                className={cn(
                  "p-2.5 rounded-lg border text-xs font-medium text-center transition-all flex flex-col items-center gap-1",
                  pageSize === "circular"
                    ? "border-slate-900 bg-slate-900 text-white font-semibold shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <span>Circular</span>
                <span className="text-[10px] opacity-70">216 x 140 mm</span>
              </button>
            </div>
          </div>

          {/* Orientación */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Orientación</Label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOrientation("portrait")}
                className={cn(
                  "p-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all",
                  orientation === "portrait"
                    ? "border-slate-900 bg-slate-900 text-white font-semibold shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <RectangleVertical className="h-4 w-4" />
                <span>Vertical (Portrait)</span>
              </button>

              <button
                type="button"
                onClick={() => setOrientation("landscape")}
                className={cn(
                  "p-3 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition-all",
                  orientation === "landscape"
                    ? "border-slate-900 bg-slate-900 text-white font-semibold shadow-xs"
                    : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                )}
              >
                <RectangleHorizontal className="h-4 w-4" />
                <span>Horizontal (Landscape)</span>
              </button>
            </div>
          </div>

          {/* Márgenes */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Márgenes de la página</Label>
            <div className="grid grid-cols-4 gap-1.5">
              {(["estandar", "estrecho", "ancho", "personalizado"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMarginPreset(m)}
                  className={cn(
                    "px-2 py-1.5 rounded-md border text-[11px] font-medium capitalize text-center transition-all",
                    marginPreset === m
                      ? "border-slate-900 bg-slate-900 text-white font-semibold"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  )}
                >
                  {m === "estandar" ? "Estándar (2cm)" : m === "estrecho" ? "Estrecho" : m === "ancho" ? "Ancho" : "Manual"}
                </button>
              ))}
            </div>

            {marginPreset === "personalizado" && (
              <div className="grid grid-cols-4 gap-2 pt-2">
                <div className="space-y-1">
                  <Label className="text-[10px] text-slate-500">Sup. (mm)</Label>
                  <Input
                    type="number"
                    value={customMargins.top}
                    onChange={(e) => setCustomMargins({ ...customMargins, top: Number(e.target.value) })}
                    className="px-1 text-center"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-slate-500">Inf. (mm)</Label>
                  <Input
                    type="number"
                    value={customMargins.bottom}
                    onChange={(e) => setCustomMargins({ ...customMargins, bottom: Number(e.target.value) })}
                    className="px-1 text-center"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-slate-500">Izq. (mm)</Label>
                  <Input
                    type="number"
                    value={customMargins.left}
                    onChange={(e) => setCustomMargins({ ...customMargins, left: Number(e.target.value) })}
                    className="px-1 text-center"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[10px] text-slate-500">Der. (mm)</Label>
                  <Input
                    type="number"
                    value={customMargins.right}
                    onChange={(e) => setCustomMargins({ ...customMargins, right: Number(e.target.value) })}
                    className="px-1 text-center"
                  />
                </div>
              </div>
            )}
          </div>

          <DialogFooter className="pt-3">
            <Button type="button" variant="outline" onClick={onClose} className="h-9 text-xs border-slate-200">
              Cancelar
            </Button>
            <Button type="submit" className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium gap-1.5">
              <span>Continuar al lienzo</span>
              <Check className="h-3.5 w-3.5" />
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
