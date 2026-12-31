"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowUp, Bot, ChevronDown, Check, Paperclip, Plus, Puzzle, Shapes, Square, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { GENERAL_TEMPLATE_KINDS, templateKindOf } from "@/lib/builderTemplate/template-kind"
import { useAiModels } from "@/hooks/ai/use-ai-queries"
import type { TemplateKind } from "@/types/builderTemplate/template"

/** Habilidades que se pueden activar para que el asistente las use al crear. */
export const AI_SKILLS = [
  { id: "objetivos", label: "Objetivos de aprendizaje", hint: "Redacta y ordena los objetivos" },
  { id: "preguntas", label: "Preguntas de práctica", hint: "Selección, verdadero o falso y completar" },
  { id: "rubrica", label: "Rúbrica de evaluación", hint: "Criterios y niveles de desempeño" },
  { id: "piar", label: "Ajustes razonables", hint: "Adapta el contenido para el PIAR" },
  { id: "estandares", label: "Alinear con estándares", hint: "Relaciona el contenido con el currículo" },
] as const

/** Ideas que se van escribiendo solas para mostrar lo que se puede pedir. */
const EXAMPLES = [
  // Planeación
  "Crea un formato de planeación semanal para grado 7° con objetivos y evidencias",
  "Crea un plan de clase sobre fracciones con inicio, desarrollo y cierre",
  "Arma una secuencia didáctica de 4 sesiones sobre el ciclo del agua",
  // Guías y talleres
  "Crea una guía de trabajo sobre ecuaciones lineales con ejemplos resueltos",
  "Diseña un taller de comprensión lectora para grado 5° con preguntas tipo ICFES",
  "Crea una guía de laboratorio para medir la densidad de líquidos",
  "Arma un taller de repaso con 10 ejercicios de porcentajes",
  // Evaluación
  "Crea una rúbrica para evaluar exposiciones orales en 4 niveles",
  "Formula 15 preguntas de selección múltiple sobre la Independencia de Colombia",
  "Diseña una evaluación diagnóstica de inglés para grado 6°",
  "Crea una lista de chequeo para revisar cuadernos de matemáticas",
  "Arma un formato de autoevaluación y coevaluación para trabajo en grupo",
  // Formatos institucionales
  "Crea un formato de observador del estudiante con seguimiento por fechas",
  "Diseña un formato de PIAR con ajustes razonables por área",
  "Crea un acta de reunión de padres con compromisos y firmas",
  "Redacta una circular para informar la salida pedagógica del viernes",
  "Crea un formato de plan de mejoramiento para estudiantes con bajo desempeño",
  // Recursos de clase
  "Crea una sopa de letras con vocabulario de los ecosistemas",
  "Diseña una ficha de lectura para el libro \"La vorágine\"",
  "Crea un cuadro comparativo entre célula animal y vegetal",
]

const STORAGE_KEY = "lenio_lab_composer_v1"

interface StoredChoices {
  model: string
  skills: string[]
}

export interface ComposerSubmit {
  prompt: string
  kind: TemplateKind | null
  /** Id del modelo elegido; vacío si aún no cargó la lista (el servidor usa el predeterminado). */
  model: string
  skills: string[]
  attachments: string[]
}

interface AssistantComposerProps {
  onSubmit: (value: ComposerSubmit) => void
  /** Texto y clase que llegan desde los atajos de arriba. */
  seed?: { prompt: string; kind: TemplateKind; nonce: number } | null
  /** Para espacios angostos (la barra del asistente): todas las opciones van en un solo menú, junto al botón de enviar. */
  compact?: boolean
  /** Hay una conversación en curso: el cuadro deja de mostrar ejemplos que cambian y queda listo para el siguiente mensaje. */
  inConversation?: boolean
  /** La IA está respondiendo: el botón de enviar pasa a ser el de detener. */
  isResponding?: boolean
  onStop?: () => void
}

export default function AssistantComposer({ onSubmit, seed, compact = false, inConversation = false, isResponding = false, onStop }: AssistantComposerProps) {
  const [prompt, setPrompt] = useState("")
  const [kind, setKind] = useState<TemplateKind | null>(null)
  const [model, setModel] = useState<string | null>(null)
  const { data: models = [] } = useAiModels()
  const [skills, setSkills] = useState<string[]>([])
  const [files, setFiles] = useState<File[]>([])
  const fileInput = useRef<HTMLInputElement>(null)
  const loaded = useRef(false)

  // Recuerda el modelo y las skills; el tipo de documento siempre empieza sin elegir.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) {
        const stored = JSON.parse(raw) as Partial<StoredChoices>
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lee las últimas elecciones del almacenamiento local
        if (stored.model) setModel(stored.model)
        if (Array.isArray(stored.skills)) setSkills(stored.skills)
      }
    } catch {
      /* sin elecciones guardadas */
    }
    loaded.current = true
  }, [])
  useEffect(() => {
    if (!loaded.current) return
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ model: model ?? "", skills } satisfies StoredChoices))
  }, [model, skills])

  useEffect(() => {
    if (!seed) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- aplica el atajo elegido arriba
    setPrompt(seed.prompt)
    setKind(seed.kind)
  }, [seed])

  const send = () => {
    const text = prompt.trim()
    if (!text) return
    onSubmit({ prompt: text, kind, model: activeModel?.id ?? "", skills, attachments: files.map((f) => f.name) })
    // Una conversación sigue en la misma pantalla: el cuadro queda listo para el siguiente mensaje.
    if (!kind) setPrompt("")
  }

  const kindDef = kind ? templateKindOf(kind) : null
  // El modelo elegido se valida contra la lista del servidor: si ya no existe, se usa el predeterminado.
  const activeModel = models.find((m) => m.id === model) ?? models.find((m) => m.isDefault) ?? models[0]

  return (
    <div className="w-full rounded-[2rem] border border-border bg-card p-3 pl-4 text-left shadow-xl shadow-primary/10 transition-shadow focus-within:border-primary/40">
      <div className="relative">
        <Textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault()
              if (!isResponding) send()
            }
          }}
          rows={2}
          placeholder={inConversation ? "Escribe un mensaje…" : undefined}
          aria-label={inConversation ? "Escribe un mensaje" : "Describe lo que quieres crear"}
          className="max-h-40 min-h-16 resize-none border-0 bg-transparent px-2 py-1.5 text-base shadow-none focus-visible:ring-0 md:text-base dark:bg-transparent"
        />
        {!prompt && !inConversation && <TypingHint phrases={EXAMPLES} />}
      </div>

      {files.length > 0 && (
        <div className="flex flex-wrap gap-2 px-1 pb-2">
          {files.map((file, index) => (
            <span key={`${file.name}-${index}`} className="inline-flex max-w-48 items-center gap-1.5 rounded-lg bg-muted px-2 py-1 text-xs text-foreground">
              <Paperclip className="size-3 shrink-0" />
              <span className="truncate">{file.name}</span>
              <button type="button" className="cursor-pointer" aria-label={`Quitar ${file.name}`} onClick={() => setFiles((prev) => prev.filter((_, i) => i !== index))}>
                <X className="size-3 text-muted-foreground hover:text-foreground" />
              </button>
            </span>
          ))}
        </div>
      )}

      {compact ? (
        <div className="flex items-center justify-between gap-2 pt-2">
          <input
            ref={fileInput}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])])
              e.target.value = ""
            }}
          />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon" aria-label="Más opciones" title="Más opciones" className={cn("size-9", skills.length > 0 || kind ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-muted-foreground")}>
                <Plus className="size-4.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              <DropdownMenuItem onSelect={() => fileInput.current?.click()}>
                <Paperclip className="size-4" />
                Adjuntar archivos
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Puzzle className="size-4" />
                  Skills
                  {skills.length > 0 && <span className="ml-auto rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{skills.length}</span>}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-72">
                  <DropdownMenuLabel className="text-xs text-muted-foreground">Qué puede hacer el asistente</DropdownMenuLabel>
                  {AI_SKILLS.map((skill) => (
                    <DropdownMenuCheckboxItem
                      key={skill.id}
                      checked={skills.includes(skill.id)}
                      onSelect={(e) => e.preventDefault()}
                      onCheckedChange={(checked) => setSkills((prev) => (checked ? [...prev, skill.id] : prev.filter((id) => id !== skill.id)))}
                    >
                      <span className="flex flex-col">
                        <span className="text-sm">{skill.label}</span>
                        <span className="text-xs text-muted-foreground">{skill.hint}</span>
                      </span>
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  {kindDef ? <kindDef.icon className="size-4" /> : <Shapes className="size-4" />}
                  {kindDef ? kindDef.label : "Tipo de documento"}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {GENERAL_TEMPLATE_KINDS.map((k) => (
                    <DropdownMenuItem key={k.value} onClick={() => setKind(k.value)} className={cn("items-start", k.hoverClass)}>
                      <k.icon className="mt-0.5 size-4" />
                      <span className="flex max-w-60 flex-col">
                        <span className="font-medium">{k.label}</span>
                        <span className="text-xs font-normal text-muted-foreground">{k.description}</span>
                      </span>
                      {kind === k.value && <Check className="ml-auto size-4" />}
                    </DropdownMenuItem>
                  ))}
                  {kind && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => setKind(null)} className="text-muted-foreground">
                        Sin tipo
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <Bot className="size-4" />
                  {activeModel?.label ?? "Modelo"}
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="w-64">
                  <DropdownMenuLabel className="text-xs text-muted-foreground">Modelo de IA</DropdownMenuLabel>
                  {models.map((m) => (
                    <DropdownMenuItem key={m.id} onClick={() => setModel(m.id)}>
                      <span className="flex flex-col">
                        <span className="text-sm">{m.label}</span>
                        <span className="text-xs text-muted-foreground">{m.hint}</span>
                      </span>
                      {activeModel?.id === m.id && <Check className="ml-auto size-4 text-primary" />}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            type="button"
            size="icon"
            className="size-9"
            disabled={isResponding ? !onStop : !prompt.trim()}
            onClick={isResponding ? onStop : send}
            title={isResponding ? "Detener" : kind ? "Crear" : "Enviar"}
            aria-label={isResponding ? "Detener respuesta" : kind ? "Crear" : "Enviar"}
          >
            {isResponding ? <Square className="size-4 fill-current" /> : <ArrowUp className="size-4.5" />}
          </Button>
        </div>
      ) : (
      <div className="flex items-center justify-between gap-2 pt-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <input
            ref={fileInput}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              setFiles((prev) => [...prev, ...Array.from(e.target.files ?? [])])
              e.target.value = ""
            }}
          />
          <Button type="button" variant="ghost" size="icon" className="size-9 text-muted-foreground" title="Adjuntar archivos" onClick={() => fileInput.current?.click()}>
            <Plus className="size-4.5" />
          </Button>

          {/* Skills */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className={cn("h-9 gap-1.5 px-2.5 text-sm", skills.length > 0 ? "bg-primary/10 text-primary hover:bg-primary/15" : "text-muted-foreground")}>
                <Puzzle className="size-4" />
                Skills
                {skills.length > 0 && <span className="rounded-full bg-primary px-1.5 text-xs text-primary-foreground">{skills.length}</span>}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Qué puede hacer el asistente</DropdownMenuLabel>
              {AI_SKILLS.map((skill) => (
                <DropdownMenuCheckboxItem
                  key={skill.id}
                  checked={skills.includes(skill.id)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(checked) => setSkills((prev) => (checked ? [...prev, skill.id] : prev.filter((id) => id !== skill.id)))}
                >
                  <span className="flex flex-col">
                    <span className="text-sm">{skill.label}</span>
                    <span className="text-xs text-muted-foreground">{skill.hint}</span>
                  </span>
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Tipo de documento: vacío hasta que se elija uno */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className={cn("h-9 gap-1.5 px-2.5 text-sm", kindDef ? kindDef.badgeClass : "border border-dashed border-border text-muted-foreground")}>
                {kindDef ? <kindDef.icon className="size-4" /> : <Shapes className="size-4" />}
                {kindDef ? kindDef.label : "Elegir tipo…"}
                <ChevronDown className="size-3.5 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              {GENERAL_TEMPLATE_KINDS.map((k) => (
                <DropdownMenuItem key={k.value} onClick={() => setKind(k.value)} className={cn("items-start", k.hoverClass)}>
                  <k.icon className="mt-0.5 size-4" />
                  <span className="flex max-w-60 flex-col">
                    <span className="font-medium">{k.label}</span>
                    <span className="text-xs font-normal text-muted-foreground">{k.description}</span>
                    <span className="text-xs font-normal text-muted-foreground">Úsalo: {k.useWhen}</span>
                  </span>
                  {kind === k.value && <Check className="ml-auto size-4" />}
                </DropdownMenuItem>
              ))}
              {kind && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => setKind(null)} className="text-muted-foreground">
                    Sin tipo
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="sm" className="h-9 gap-1.5 px-2.5 text-sm text-muted-foreground">
                <Bot className="size-4" />
                {activeModel?.label ?? "Modelo"}
                <ChevronDown className="size-3.5 opacity-70" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64">
              <DropdownMenuLabel className="text-xs text-muted-foreground">Modelo de IA</DropdownMenuLabel>
              {models.map((m) => (
                <DropdownMenuItem key={m.id} onClick={() => setModel(m.id)}>
                  <span className="flex flex-col">
                    <span className="text-sm">{m.label}</span>
                    <span className="text-xs text-muted-foreground">{m.hint}</span>
                  </span>
                  {activeModel?.id === m.id && <Check className="ml-auto size-4 text-primary" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            type="button"
            size="icon"
            className="size-9"
            disabled={isResponding ? !onStop : !prompt.trim()}
            onClick={isResponding ? onStop : send}
            title={isResponding ? "Detener" : kind ? "Crear" : "Enviar"}
            aria-label={isResponding ? "Detener respuesta" : kind ? "Crear" : "Enviar"}
          >
            {isResponding ? <Square className="size-4 fill-current" /> : <ArrowUp className="size-4.5" />}
          </Button>
        </div>
      </div>
      )}
    </div>
  )
}

/** Frases que se escriben y se borran solas sobre el cuadro vacío. */
function TypingHint({ phrases }: { phrases: string[] }) {
  const [text, setText] = useState("")

  useEffect(() => {
    let phrase = Math.floor(Math.random() * phrases.length)
    let length = 0
    let deleting = false
    let timer: ReturnType<typeof setTimeout>

    const tick = () => {
      const current = phrases[phrase]!
      length += deleting ? -1 : 1
      setText(current.slice(0, length))
      let delay = deleting ? 18 : 38
      if (!deleting && length === current.length) {
        deleting = true
        delay = 1800
      } else if (deleting && length === 0) {
        deleting = false
        phrase = (phrase + 1) % phrases.length
        delay = 400
      }
      timer = setTimeout(tick, delay)
    }
    timer = setTimeout(tick, 400)
    return () => clearTimeout(timer)
  }, [phrases])

  return (
    <span aria-hidden="true" className="pointer-events-none absolute inset-x-2 top-1.5 text-base text-muted-foreground/70">
      {text}
      <span className="ml-0.5 inline-block h-4 w-px translate-y-0.5 animate-pulse bg-muted-foreground/70" />
    </span>
  )
}
