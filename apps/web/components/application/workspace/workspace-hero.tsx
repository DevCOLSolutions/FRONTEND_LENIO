"use client"

import { useEffect, useMemo, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { sileo } from "sileo"
import { cn } from "@workspace/ui/lib/utils"
import AssistantComposer from "@/components/application/assistant/assistant-composer"
import dynamic from "next/dynamic"
import { AiCreditsNote } from "@/components/application/assistant/ai-credits-note"
import { AssistantHistoryDrawer } from "@/components/application/assistant/assistant-history-drawer"
import { CreateFormatModal } from "@/components/application/forms/create-format-modal"
import { LenioIaLogo } from "@/components/application/assistant/lenio-ia-logo"
import { StructureOffer } from "@/components/application/academic/structure/structure-offer"
import { FirstTimeHint } from "@/components/application/workspace/first-time-hint"
import { WorkspaceProgressCard } from "@/components/application/workspace/workspace-progress-card"
import { WorkspaceQuickBar } from "@/components/application/workspace/workspace-quick-bar"
import { useClases } from "@/hooks/classes/use-clases"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useLabCreate } from "@/hooks/builderTemplate/use-lab-create"
import { useAiChat } from "@/hooks/ai/use-ai-chat"
import { useAiGate } from "@/hooks/ai/use-ai-gate"
import { pickGreeting } from "@/lib/builderTemplate/lab-greetings"
import type { LabConversation } from "@/lib/builderTemplate/lab-conversation-storage-service"
import type { ComposerSubmit } from "@/components/application/assistant/assistant-composer"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { useAuthStore } from "@/store/auth-store"
import { useAgendaStore } from "@/store/agenda-store"

// El hilo (con markdown y scroller) se descarga solo cuando hay una conversación.
const AiConversation = dynamic(() => import("@/components/application/assistant/ai-conversation").then((m) => m.AiConversation), { ssr: false })

/** Tema de cada tarjeta: en una misma portada solo aparece una por tema. */
const TOPIC_OF: Record<string, string> = {
  "new-class": "clases",
  "first-class": "clases",
  plan: "clases",
  "new-event": "agenda",
  agenda: "agenda",
  "new-doc": "documentos",
  formats: "documentos",
  continue: "documentos",
  workshop: "asistente",
  "new-agent": "agentes",
  homework: "asistente",
}

interface ActionCard {
  key: string
  title: string
  description: string
  /** Imagen o ícono propio de la tarjeta (ruta en /public); por ahora ninguna lo tiene. */
  image?: string
  href?: string
  onClick?: () => void
}

/** Portada del espacio: el asistente de Lenio, con accesos a lo que se puede hacer en la app. */
export function WorkspaceHero() {
  const router = useRouter()
  const params = useParams()
  const nanoId = params?.nanoId as string
  const firstName = useAuthStore((s) => s.user?.firstName)
  const { data: templates, isSuccess: docsLoaded } = useTemplates()
  const { data: classes, isSuccess: classesLoaded } = useClases({})
  const { createFromPrompt, createFromConfig } = useLabCreate()
  const chat = useAiChat({ workspaceId: nanoId })
  const gate = useAiGate(nanoId)
  const hasConversation = chat.messages.length > 0

  // Con un tipo de documento elegido se crea en el lienzo; sin tipo, es una conversación con IA de Lenio.
  const submit = async (value: ComposerSubmit) => {
    if (value.kind) {
      await createFromPrompt(value)
      return
    }
    gate.guard(() => void chat.send(value.prompt, { modelId: value.model || null, skills: value.skills, context: { screen: "home" } }))
  }

  const docs = useMemo(
    () => [...(templates ?? [])].sort((a, b) => (b.modificadoEn ?? "").localeCompare(a.modificadoEn ?? "")),
    [templates]
  )
  const lastDoc = docs[0]
  // Mientras no se sabe, se asume que hay clases para no mostrar "crea tu primera clase" por un instante.
  const hasClasses = !classesLoaded || (classes?.items.length ?? 0) > 0
  const loaded = docsLoaded && classesLoaded

  const [greeting, setGreeting] = useState("")
  const [composerKey, setComposerKey] = useState(0)
  const [seed, setSeed] = useState<{ prompt: string; kind: TemplateKind; nonce: number } | null>(null)
  const [modalOpen, setModalOpen] = useState(false)

  // El saludo se elige en el navegador y cambia con el día y el momento, no en cada recarga.
  useEffect(() => {
    if (!loaded) return
    const current = new Date()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la hora solo se conoce en el navegador
    setGreeting(pickGreeting({ date: current.toDateString(), hour: current.getHours(), name: firstName, hasDocs: docs.length > 0, hasClasses }))
  }, [loaded, firstName, docs.length, hasClasses])

  const openConversation = (conversation: LabConversation) => {
    if (!conversation.documentNanoId || !docs.some((d) => d.nanoId === conversation.documentNanoId)) {
      sileo.error({ title: "El documento ya no existe", description: "Se eliminó después de esta conversación." })
      return
    }
    router.push(`/w/${nanoId}/lab/${conversation.documentNanoId}`)
  }

  // Pool de accesos a lo que se puede hacer en Lenio; se muestran tres al azar (con contexto del espacio).
  const [picked, setPicked] = useState<string[]>([])
  const seedPrompt = (prompt: string, kind: TemplateKind) => () => setSeed({ prompt, kind, nonce: Date.now() })
  const pool: (ActionCard & { when?: "classes" | "noClasses" | "docs" })[] = [
    { key: "plan", title: "Planear clase", description: "Objetivos y evaluación", when: "classes", onClick: seedPrompt("Un formato de plan de clase semanal con objetivos, actividades y evaluación", "formato") },
    { key: "new-class", title: "Crear clase", image: "/iconos-lenio/cartuchera.png", description: "Organiza tus grupos", href: `/w/${nanoId}/classes` },
    { key: "first-class", title: "Primera clase", image: "/iconos-lenio/cartuchera.png", description: "Empieza por tus grupos", when: "noClasses", href: `/w/${nanoId}/classes` },
    { key: "new-event", title: "Nuevo evento", image: "/iconos-lenio/addevento.png", description: "Añádelo a tu agenda", onClick: () => { useAgendaStore.getState().openForm(); router.push(`/w/${nanoId}/calendar`) } },
    { key: "agenda", title: "Mi agenda", image: "/iconos-lenio/calendario.png", description: "Mira tu semana", href: `/w/${nanoId}/calendar` },
    { key: "upload", title: "Subir archivo", image: "/iconos-lenio/subirArchivo.png", description: "Al repositorio", href: `/w/${nanoId}/repository` },
    { key: "new-doc", title: "Nuevo documento", image: "/iconos-lenio/formato.png", description: "En blanco, en Lenio Lab", onClick: () => setModalOpen(true) },
    { key: "workshop", title: "Taller", image: "/iconos-lenio/taller.png", description: "Preguntas de práctica", onClick: seedPrompt("Un taller de práctica con preguntas de selección, verdadero o falso y completar espacios", "taller") },
    { key: "homework", title: "Crear tarea", image: "/iconos-lenio/tarea.png", description: "Para practicar en casa", onClick: seedPrompt("Una tarea para la casa con instrucciones claras, ejercicios graduados y criterios de revisión", "tarea") },
    { key: "formats", title: "Formatos", image: "/iconos-lenio/formato.png", description: "Tus plantillas de Lenio Lab", href: `/w/${nanoId}/lab` },
    { key: "new-agent", title: "Crear agente de IA", image: "/iconos-lenio/agentesIaVacio.png", description: "Un ayudante para tu espacio", onClick: () => sileo.info({ title: "Los agentes de IA llegan pronto", description: "Aún no se pueden crear." }) },
    { key: "team", title: "Nuevo equipo", image: "/iconos-lenio/teams.png", description: "Trabaja con colegas", href: `/w/${nanoId}/teams` },
    { key: "continue", title: "Continuar", description: lastDoc?.nombre ?? "", when: "docs", href: lastDoc ? `/w/${nanoId}/lab/${lastDoc.nanoId}` : undefined },
  ]
  const available = pool.filter((c) => c.when === undefined || (c.when === "classes" && hasClasses) || (c.when === "noClasses" && !hasClasses) || (c.when === "docs" && Boolean(lastDoc)))

  // El azar se calcula una sola vez en el navegador, cuando ya se sabe el estado del espacio.
  useEffect(() => {
    if (!loaded) return
    const keys = available.map((c) => c.key)
    // Sin clases, la primera sugerencia siempre es crear la primera.
    const first = !hasClasses ? ["first-class"] : []
    const rest = keys.filter((k) => !first.includes(k)).sort(() => Math.random() - 0.5)
    // Sin repeticiones: tarjetas del mismo tema (dos de agenda, dos de formatos…) no salen juntas.
    const topics = new Set<string>(first.map((k) => TOPIC_OF[k] ?? k))
    const spread = rest.filter((k) => {
      const topic = TOPIC_OF[k] ?? k
      if (topics.has(topic)) return false
      topics.add(topic)
      return true
    })
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el azar solo se calcula en el navegador
    setPicked([...first, ...spread].slice(0, 3))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- se reordena solo cuando cambia el estado del espacio
  }, [loaded, hasClasses, Boolean(lastDoc)])
  const cards = picked.map((k) => available.find((c) => c.key === k)).filter((c): c is ActionCard => Boolean(c))

  const cardClass =
    "group flex min-w-0 cursor-pointer items-center gap-3 rounded-lg border border-border bg-card p-3 text-left shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring outline-none"

  return (
    <div className="relative flex flex-1 overflow-x-clip bg-linear-to-b from-transparent via-primary/[0.03] to-brand-orange/10">
      <WorkspaceQuickBar />
      {/* La portada ocupa lo que deja el historial y se mantiene centrada en ese espacio. */}
      <div className="mx-auto flex min-w-0 max-w-4xl flex-1 flex-col justify-center gap-8 px-6 pt-20 pb-10">
        {hasConversation ? (
          <div key="conversacion" className="flex h-[60svh] min-h-80 flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none">
            <AiConversation chat={chat} workspaceId={nanoId} />
          </div>
        ) : (
          // Al cerrar una conversación, la portada vuelve deslizándose desde abajo en lugar de aparecer de golpe.
          <div key="portada" className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-300 motion-reduce:animate-none">
        <section className="flex flex-col items-center gap-3 text-center">
          {/* El logo es el del asistente, no el de la marca: se nombra para que no se confunda con Lenio. */}
          <div className="flex flex-col items-center gap-1.5">
            <LenioIaLogo className="size-16" />
            <span className="rounded-full border border-border bg-card px-2.5 py-0.5 text-xs font-medium text-muted-foreground">IA de Lenio</span>
          </div>
          {/* Sin alto reservado: el saludo ocupa un renglón o dos según su texto. Se mantiene invisible hasta que se elige, para que no se vea saltar. */}
          <h1 className={cn("max-w-2xl text-balance text-3xl font-semibold tracking-tight text-foreground transition-opacity duration-300 sm:text-4xl", greeting ? "opacity-100" : "opacity-0")}>{greeting || "\u00A0"}</h1>
          <p className="text-sm text-muted-foreground">¿En qué te puedo ayudar hoy?</p>
        </section>

        <section className="grid min-h-16 grid-cols-1 gap-2 sm:grid-cols-3">
          {cards.map((card) => {
            const body = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- imagen decorativa pequeña de /public */}
                {card.image && <img src={card.image} alt="" className="size-14 shrink-0 object-contain mix-blend-multiply dark:mix-blend-normal" />}
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold text-foreground">{card.title}</span>
                  <span className="block truncate text-xs text-muted-foreground">{card.description}</span>
                </span>
              </>
            )
            return card.href ? (
              <Link key={card.key} href={card.href} className={cardClass}>{body}</Link>
            ) : (
              <button key={card.key} type="button" onClick={card.onClick} className={cn(cardClass)}>{body}</button>
            )
          })}
        </section>

        <FirstTimeHint hint="ai" title="Cuéntale a la IA de Lenio qué necesitas">
          Escribe una instrucción, por ejemplo: «Un taller de fracciones para grado quinto con 5 preguntas». Se crea un documento que puedes ajustar en el lienzo.
        </FirstTimeHint>

        <StructureOffer />
        {loaded && <WorkspaceProgressCard nanoId={nanoId} hasClasses={(classes?.items.length ?? 0) > 0} />}
          </div>
        )}

        <AssistantComposer key={composerKey} onSubmit={submit} seed={seed} inConversation={hasConversation} isResponding={chat.isStreaming} onStop={chat.stop} />
        {hasConversation && (
          <div className="flex items-center justify-between gap-3">
            <AiCreditsNote workspaceId={nanoId} />
            <button type="button" onClick={() => chat.reset()} className="shrink-0 text-xs text-muted-foreground underline underline-offset-3 hover:text-foreground">
              Nueva conversación
            </button>
          </div>
        )}
      </div>

      <AssistantHistoryDrawer workspaceId={nanoId} activeChatId={chat.conversationId} onOpenChat={(id) => chat.load(id).catch(() => sileo.error({ title: "No se pudo abrir la conversación", description: "Inténtalo de nuevo." }))} onChatDeleted={(id) => id === chat.conversationId && chat.reset()} onNew={() => { chat.reset(); setComposerKey((k) => k + 1); setSeed(null) }} onOpen={openConversation} />

      <CreateFormatModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={async (config) => {
          if (await createFromConfig(config)) setModalOpen(false)
        }}
      />
      {gate.dialog}
    </div>
  )
}
