"use client"

import { useState, type ComponentType } from "react"
import Image from "next/image"
import { ArrowLeft, ArrowRight, Check, FilePlus2, Loader2, FileText, Maximize2, Minimize2, Pencil, RectangleHorizontal, RectangleVertical, Shapes, Square } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@workspace/ui/components/dialog"
import { cn } from "@workspace/ui/lib/utils"
import { useTemplateKinds } from "@/hooks/builderTemplate/use-template-kinds"
import { CATEGORY_BY_KIND, DEFAULT_TEMPLATE_KIND, templateKindOf, type TemplateKindDefinition } from "@/lib/builderTemplate/template-kind"
import type { TemplateCategory, TemplateGenerationStrategy, TemplateKind } from "./types"

export interface PageSetupConfig {
  title: string
  category: TemplateCategory
  kind: TemplateKind
  generationStrategy: TemplateGenerationStrategy
  pageSize: "carta" | "a4" | "oficio" | "circular"
  orientation: "portrait" | "landscape"
  marginPreset: "estandar" | "estrecho" | "ancho" | "personalizado"
  margins: { top: number; bottom: number; left: number; right: number }
}

interface CreateFormatModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (config: PageSetupConfig) => void | Promise<unknown>
}

type PageSize = PageSetupConfig["pageSize"]
type Orientation = PageSetupConfig["orientation"]
type MarginPreset = "estrecho" | "estandar" | "ancho"

interface Option<T extends string> {
  value: T
  label: string
  hint: string
  icon: ComponentType<{ className?: string }>
}

const SIZES: Option<PageSize>[] = [
  { value: "carta", label: "Carta", hint: "215.9 × 279.4 mm", icon: FileText },
  { value: "a4", label: "A4", hint: "210 × 297 mm", icon: FileText },
  { value: "oficio", label: "Oficio", hint: "215.9 × 355.6 mm", icon: FileText },
  { value: "circular", label: "Circular", hint: "216 × 140 mm", icon: FileText },
]

const ORIENTATIONS: Option<Orientation>[] = [
  { value: "portrait", label: "Vertical", hint: "Para textos y formatos", icon: RectangleVertical },
  { value: "landscape", label: "Horizontal", hint: "Para tablas anchas", icon: RectangleHorizontal },
]

/** Márgenes en mm, los mismos presets del inspector del documento. */
const MARGINS: (Option<MarginPreset> & { mm: number })[] = [
  { value: "estrecho", label: "Estrecho", hint: "10 mm", icon: Minimize2, mm: 10 },
  { value: "estandar", label: "Normal", hint: "20 mm", icon: Square, mm: 20 },
  { value: "ancho", label: "Amplio", hint: "30 mm", icon: Maximize2, mm: 30 },
]

const STEPS = [
  { key: "kind", title: "Tu idea", heading: "Tipo de documento", text: "Elige qué vas a crear.", icon: Shapes },
  { key: "size", title: "La hoja", heading: "Tamaño de la hoja", text: "Elige el papel del documento.", icon: FileText },
  { key: "orientation", title: "El giro", heading: "Orientación de la hoja", text: "Elige hacia dónde crece la página.", icon: RectangleVertical },
  { key: "margins", title: "El respiro", heading: "Márgenes", text: "El espacio en blanco alrededor del contenido.", icon: Maximize2 },
  { key: "name", title: "El bautizo", heading: "", text: "", icon: Pencil },
] as const

/** Asistente corto para crear un documento: cada paso es una sola selección y el último pide el nombre. */
export function CreateFormatModal({ isOpen, onClose, onSubmit }: CreateFormatModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showGlow
        glowTone="neutral"
        // Alto fijo, igual al del paso más alto: así no hay saltos al cambiar de paso.
        className="flex h-[min(38rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 sm:max-w-4xl"
      >
        {/* Se monta al abrir y se desmonta al cerrar: cada apertura parte de cero. */}
        {isOpen && <WizardBody onClose={onClose} onSubmit={onSubmit} />}
      </DialogContent>
    </Dialog>
  )
}

function WizardBody({ onClose, onSubmit }: Pick<CreateFormatModalProps, "onClose" | "onSubmit">) {
  const [step, setStep] = useState(1)
  const [kind, setKind] = useState<TemplateKind>(DEFAULT_TEMPLATE_KIND)
  const [pageSize, setPageSize] = useState<PageSize>("carta")
  const [orientation, setOrientation] = useState<Orientation>("portrait")
  const [margin, setMargin] = useState<MarginPreset>("estandar")
  const [name, setName] = useState("")
  const [submitting, setSubmitting] = useState(false)

  const kinds = useTemplateKinds()
  const kindDef = templateKindOf(kind)
  const defaultName = `${kindDef.feminine ? "Nueva" : "Nuevo"} ${kindDef.label.toLowerCase()}`
  const info = STEPS[step - 1]!
  const isLast = step === STEPS.length

  const sizeLabel = SIZES.find((o) => o.value === pageSize)!.label
  const orientationLabel = ORIENTATIONS.find((o) => o.value === orientation)!.label
  const marginDef = MARGINS.find((o) => o.value === margin)!
  const summary: Record<string, string> = {
    kind: kindDef.label,
    size: sizeLabel,
    orientation: orientationLabel,
    margins: `${marginDef.label} · ${marginDef.hint}`,
    name: name.trim() || defaultName,
  }

  const finish = async () => {
    if (submitting) return
    setSubmitting(true)
    try {
      await onSubmit({
      title: name.trim() || defaultName,
      category: CATEGORY_BY_KIND[kind],
      kind,
      generationStrategy: "unico",
      pageSize,
      orientation,
      marginPreset: margin,
      margins: { top: marginDef.mm, bottom: marginDef.mm, left: marginDef.mm, right: marginDef.mm },
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <DialogTitle className="sr-only">Crear documento</DialogTitle>

      {/* Barra lateral: marca y pasos */}
      <aside className="hidden w-60 shrink-0 flex-col gap-8 border-r border-border/60 bg-muted/30 p-6 md:flex">
        <div className="flex items-center gap-2">
          <Image src="/LogoLenioSVG.svg" alt="" width={24} height={24} />
          <span className="font-heading text-lg font-semibold">Lenio</span>
          <span className={cn("font-heading text-lg font-semibold", kindDef.accent.text)}>Lab</span>
        </div>
        <nav aria-label="Progreso del asistente">
          <ol className="flex flex-col">
            {STEPS.map((item, i) => {
              const number = i + 1
              const done = number < step
              const current = number === step
              return (
                <li key={item.key} className="relative">
                  {i < STEPS.length - 1 && (
                    <span aria-hidden className={cn("absolute top-9 -bottom-2 left-4.5 w-px -translate-x-1/2", done ? "bg-foreground/25" : "bg-border")} />
                  )}
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => setStep(number)}
                    aria-current={current ? "step" : undefined}
                    className={cn("flex w-full items-start gap-3 rounded-lg px-1 py-2 text-left text-sm transition-colors enabled:cursor-pointer", current ? "text-foreground" : "text-muted-foreground enabled:hover:text-foreground")}
                  >
                    <span
                      className={cn(
                        "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-medium transition-colors",
                        current && `${kindDef.accent.border} ${kindDef.accent.solid} text-white`,
                        done && `border-transparent ${kindDef.accent.soft} ${kindDef.accent.text}`,
                        !current && !done && "border-border bg-card"
                      )}
                    >
                      {done ? <Check className="size-3.5" /> : <item.icon className="size-3.5" />}
                    </span>
                    <span className="min-w-0 pt-0.5">
                      <span className={cn("block truncate leading-6", current && "font-medium")}>{item.title}</span>
                      {number <= step && summary[item.key] && <span className="block truncate text-sm text-muted-foreground">{summary[item.key]}</span>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Progreso en pantallas pequeñas */}
        <div className="space-y-2 border-b border-border/60 px-4 py-3 pr-12 text-sm md:hidden">
          <p>
            <span className="text-muted-foreground">Paso {step} de {STEPS.length}</span> <span className="font-medium">{info.title}</span>
          </p>
          <div className="h-1 overflow-hidden rounded-full bg-muted">
            <div className={cn("h-full rounded-full transition-all", kindDef.accent.solid)} style={{ width: `${(step / STEPS.length) * 100}%` }} />
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-6 sm:px-8">
          <div className="space-y-1 pr-8">
            <DialogDescription asChild>
              <h3 className="font-heading text-xl font-medium tracking-tight text-foreground">
                {isLast ? `¿Cómo quieres llamar ${kindDef.feminine ? "esta" : "este"} ${kindDef.label.toLowerCase()}?` : info.heading}
              </h3>
            </DialogDescription>
            <p className="text-sm text-muted-foreground">{isLast ? "Podrás cambiarlo después desde el lienzo." : info.text}</p>
          </div>

          {step === 1 && (
            <OptionGrid
              columns={2}
              options={kinds.map((k) => ({ value: k.value, label: k.label, hint: k.description, extra: k.useWhen, icon: k.icon, accent: k }))}
              value={kind}
              onChange={setKind}
              accent={kindDef}
            />
          )}
          {step === 2 && <OptionGrid columns={2} options={SIZES} value={pageSize} onChange={setPageSize} accent={kindDef} />}
          {step === 3 && <OptionGrid columns={2} options={ORIENTATIONS} value={orientation} onChange={setOrientation} accent={kindDef} />}
          {step === 4 && <OptionGrid columns={3} options={MARGINS} value={margin} onChange={setMargin} accent={kindDef} />}
          {step === 5 && (
            <div className="space-y-4">
              <Input
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && finish()}
                placeholder={defaultName}
                aria-label="Nombre del documento"
              />
              <div className={cn("flex flex-wrap items-center gap-2 rounded-xl p-3 text-sm", kindDef.accent.soft)}>
                <kindDef.icon className={cn("size-4", kindDef.accent.text)} />
                <span className="font-medium text-foreground">{kindDef.label}</span>
                <span className="text-muted-foreground">
                  · {sizeLabel} {orientationLabel.toLowerCase()} · márgenes {marginDef.label.toLowerCase()}
                </span>
              </div>
            </div>
          )}
        </div>

        <footer className="flex h-16 shrink-0 items-center justify-between border-t border-border bg-popover px-6 select-none">
          <Button type="button" variant="outline" onClick={step === 1 ? onClose : () => setStep(step - 1)}>
            <ArrowLeft className="size-4" />
            {step === 1 ? "Cancelar" : "Volver"}
          </Button>
          {isLast ? (
            <Button type="button" onClick={finish} disabled={submitting}>
              {submitting ? <Loader2 className="size-4 animate-spin" /> : <FilePlus2 className="size-4" />}
              Crear
            </Button>
          ) : (
            <Button type="button" onClick={() => setStep(step + 1)}>
              Continuar
              <ArrowRight className="size-4" />
            </Button>
          )}
        </footer>
      </div>
    </>
  )
}

interface OptionGridProps<T extends string> {
  columns: 2 | 3
  options: (Option<T> & { accent?: TemplateKindDefinition; extra?: string })[]
  value: T
  onChange: (value: T) => void
  /** Color de acento del documento que se está creando. */
  accent: TemplateKindDefinition
}

/** Opciones para elegir una: tarjetas con ícono, nombre y una línea de detalle. */
function OptionGrid<T extends string>({ columns, options, value, onChange, accent }: OptionGridProps<T>) {
  return (
    <div role="radiogroup" className={cn("grid gap-2", columns === 3 ? "grid-cols-3" : "grid-cols-2")}>
      {options.map((option) => {
        const selected = option.value === value
        // Las clases de documento se pintan cada una con su color; el resto, con el de la clase elegida.
        const own = option.accent ?? accent
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative flex cursor-pointer flex-col items-start gap-1.5 rounded-xl border p-3 text-left transition-colors",
              selected ? `${own.accent.border} ${own.accent.soft}` : "border-border bg-card hover:bg-muted/40"
            )}
          >
            <span className={cn("flex size-8 items-center justify-center rounded-lg", option.accent ? option.accent.badgeClass : selected ? `${own.accent.soft} ${own.accent.text}` : "bg-muted text-muted-foreground")}>
              <option.icon className="size-4" />
            </span>
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-foreground">{option.label}</span>
              {option.hint && <span className="block text-sm text-muted-foreground">{option.hint}</span>}
              {option.extra && (
                <span className="block pt-1 text-sm text-foreground/80">
                  <span className="font-medium">Úsalo: </span>
                  {option.extra}
                </span>
              )}
            </span>
            {selected && <Check className={cn("absolute top-2.5 right-2.5 size-4", own.accent.text)} />}
          </button>
        )
      })}
    </div>
  )
}
