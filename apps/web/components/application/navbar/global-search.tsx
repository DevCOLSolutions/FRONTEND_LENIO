"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowDown, ArrowUp, BookOpen, Bot, CornerDownLeft, FileImage, FileText, Search, X } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "@workspace/ui/components/dialog"
import { NavbarSearch } from "@workspace/ui/components/app-navbar"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useClases } from "@/hooks/classes/use-clases"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useTemplateKinds } from "@/hooks/builderTemplate/use-template-kinds"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { TEMPLATE_KINDS, templateKindOf, type TemplateKindDefinition } from "@/lib/builderTemplate/template-kind"
import { normalizeText } from "@/lib/normalizeText"

type FilterId = "all" | "classes" | TemplateKind

interface Result {
  id: string
  group: string
  title: string
  subtitle?: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  iconClass?: string
}

/** Filtros que todavía no tienen de dónde buscar: el servidor aún no expone archivos ni agentes. */
const SOON_FILTERS = [
  { label: "Agentes", icon: Bot },
  { label: "Imágenes", icon: FileImage },
  { label: "PDFs", icon: FileText },
]

const PER_GROUP = 6

/** Plural de la clase de documento: Formato → Formatos, Taller → Talleres. */
const pluralOf = ({ label, plural }: Pick<TemplateKindDefinition, "label" | "plural">) => plural ?? (/[rl]$/.test(label) ? `${label}es` : `${label}s`)

/** Buscador global: la barra del centro abre un cuadro con filtros rápidos y resultados de clases y documentos de Lenio Lab. */
export function GlobalSearch() {
  const [open, setOpen] = useState(false)

  // Ctrl+K (o ⌘K) abre y cierra el buscador desde cualquier pantalla.
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setOpen((value) => !value)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      <NavbarSearch placeholder="Busca en todo Lenio" shortcut="Ctrl K" onClick={() => setOpen(true)} />
      {open && <SearchDialog onClose={() => setOpen(false)} />}
    </>
  )
}

function SearchDialog({ onClose }: { onClose: () => void }) {
  const router = useRouter()
  const { nanoId } = useParams<{ nanoId: string }>()
  const { data: classes } = useClases({})
  const { data: templates } = useTemplates()
  const [query, setQuery] = useState("")
  const [filter, setFilter] = useState<FilterId>("all")
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLDivElement>(null)

  const results = useMemo(() => {
    const q = normalizeText(query.trim())
    const matches = (text: string) => !q || normalizeText(text).includes(q)
    const out: Result[] = []

    if (filter === "all" || filter === "classes") {
      const list = (classes?.items ?? []).filter((c) => matches(`${c.nombre} ${c.grado ?? ""}`)).slice(0, PER_GROUP)
      for (const c of list) {
        out.push({ id: `class-${c.nanoId}`, group: "Clases", title: c.nombre, subtitle: c.grado || undefined, href: `/w/${nanoId}/classes/${c.nanoId}`, icon: BookOpen, iconClass: "text-primary" })
      }
    }

    const docs = [...(templates ?? [])]
      .sort((a, b) => (b.modificadoEn ?? "").localeCompare(a.modificadoEn ?? ""))
      .filter((d) => (filter === "all" ? true : d.tipo === filter || (filter === "formato" && !d.tipo)))
      .filter((d) => filter !== "classes" && matches(d.nombre))
    for (const kind of TEMPLATE_KINDS) {
      const ofKind = docs.filter((d) => templateKindOf(d.tipo).value === kind.value).slice(0, PER_GROUP)
      for (const d of ofKind) {
        out.push({ id: `doc-${d.nanoId}`, group: pluralOf(kind), title: d.nombre, subtitle: d.categoria, href: `/w/${nanoId}/lab/${d.nanoId}`, icon: kind.icon, iconClass: kind.accent.text })
      }
    }
    return out
  }, [classes, templates, query, filter, nanoId])

  const select = (result: Result) => {
    onClose()
    router.push(result.href)
  }

  const move = (delta: number) => {
    if (results.length === 0) return
    const next = (active + delta + results.length) % results.length
    setActive(next)
    listRef.current?.querySelector<HTMLElement>(`[data-index="${next}"]`)?.scrollIntoView({ block: "nearest" })
  }

  const kinds = useTemplateKinds()
  const filters: { id: FilterId; label: string }[] = [
    { id: "all", label: "Todo" },
    { id: "classes", label: "Clases" },
    ...kinds.map((k) => ({ id: k.value as FilterId, label: pluralOf(k) })),
  ]

  let lastGroup = ""

  return (
    <Dialog open onOpenChange={(value) => !value && onClose()}>
      <DialogContent showCloseButton={false} className="flex h-[40rem] max-h-[calc(100dvh-4rem)] flex-col gap-0 p-0 sm:max-w-3xl">
        <DialogTitle className="sr-only">Buscar en Lenio</DialogTitle>
        <DialogDescription className="sr-only">Busca clases, formatos, guías, talleres y tareas.</DialogDescription>

        <div className="flex items-center gap-2 border-b border-border px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActive(0)
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault()
                move(1)
              } else if (e.key === "ArrowUp") {
                e.preventDefault()
                move(-1)
              } else if (e.key === "Enter" && results[active]) {
                e.preventDefault()
                select(results[active])
              }
            }}
            placeholder="Busca en todo Lenio"
            aria-label="Buscar en Lenio"
            className="h-14 w-full bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-border px-4 py-2.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setFilter(f.id)
                setActive(0)
              }}
              aria-pressed={filter === f.id}
              className={cn(
                "cursor-pointer rounded-lg border px-3 py-1.5 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                filter === f.id ? "border-primary/40 bg-primary/10 text-primary" : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"
              )}
            >
              {f.label}
            </button>
          ))}
          {SOON_FILTERS.map((f) => (
            <button key={f.label} type="button" disabled title="Disponible pronto" className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-dashed border-border px-3 py-1.5 text-sm text-muted-foreground/60">
              <f.icon className="size-3.5" aria-hidden="true" />
              {f.label}
            </button>
          ))}
        </div>

        <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-sm text-muted-foreground">{query ? "No encontré nada con ese texto." : "Aún no hay nada para mostrar."}</p>
          ) : (
            results.map((result, index) => {
              const showGroup = result.group !== lastGroup
              lastGroup = result.group
              return (
                <div key={result.id}>
                  {showGroup && <p className="px-3 pt-3 pb-1 text-xs font-medium text-muted-foreground">{result.group}</p>}
                  <button
                    type="button"
                    data-index={index}
                    onClick={() => select(result)}
                    onMouseMove={(e) => {
                      // Solo si el mouse se movió de verdad: al desplazar la lista con el teclado no debe robarle la selección.
                      if (e.movementX !== 0 || e.movementY !== 0) setActive(index)
                    }}
                    className={cn("flex h-11 w-full cursor-pointer items-center gap-3 rounded-lg px-3 text-left text-sm outline-none", index === active ? "bg-accent text-foreground" : "text-foreground/80")}
                  >
                    <result.icon className={cn("size-5 shrink-0", result.iconClass)} aria-hidden="true" />
                    <span className="truncate">{result.title}</span>
                    {result.subtitle && <span className="ml-auto shrink-0 truncate text-xs text-muted-foreground">{result.subtitle}</span>}
                  </button>
                </div>
              )
            })
          )}
        </div>

        <DialogFooter className="m-0 flex-row items-center justify-between gap-3 rounded-b-xl px-4 py-3 text-xs text-muted-foreground sm:justify-between">
          {/* Los botones no le quitan el foco al campo de texto, así el teclado sigue funcionando. */}
          <div className="flex items-center gap-1.5" onMouseDown={(e) => e.preventDefault()}>
            <Button type="button" variant="outline" size="icon-sm" aria-label="Resultado anterior" title="Resultado anterior (↑)" disabled={results.length === 0} onClick={() => move(-1)}>
              <ArrowUp className="size-4" />
            </Button>
            <Button type="button" variant="outline" size="icon-sm" aria-label="Resultado siguiente" title="Resultado siguiente (↓)" disabled={results.length === 0} onClick={() => move(1)}>
              <ArrowDown className="size-4" />
            </Button>
            <Button type="button" variant="outline" size="sm" disabled={!results[active]} onClick={() => results[active] && select(results[active])}>
              <CornerDownLeft className="size-4" />
              Abrir
            </Button>
          </div>
          <div onMouseDown={(e) => e.preventDefault()}>
            <Button type="button" variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground">
              <X className="size-4" />
              Cerrar
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
