"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useParams, usePathname, useRouter } from "next/navigation"
import { GripVertical, History, SquarePen, X } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import AssistantComposer from "@/components/application/assistant/assistant-composer"
import { AssistantHistoryDrawer } from "@/components/application/assistant/assistant-history-drawer"
import dynamic from "next/dynamic"
import { AiCreditsNote } from "@/components/application/assistant/ai-credits-note"
import { LenioIaLogo } from "@/components/application/assistant/lenio-ia-logo"
import { useAssistantStore } from "@/store/assistant-store"
import { useClaseStore } from "@/store/class-store"
import { resolveAssistantContext } from "@/lib/assistant/page-context"
import { useTemplates } from "@/hooks/builderTemplate/use-templates"
import { useLabCreate } from "@/hooks/builderTemplate/use-lab-create"
import { useAiChat } from "@/hooks/ai/use-ai-chat"
import { useAiGate } from "@/hooks/ai/use-ai-gate"
import type { LabConversation } from "@/lib/builderTemplate/lab-conversation-storage-service"
import type { ComposerSubmit } from "@/components/application/assistant/assistant-composer"

// El hilo (con markdown y scroller) se descarga solo cuando hay una conversación.
const AiConversation = dynamic(() => import("@/components/application/assistant/ai-conversation").then((m) => m.AiConversation), { ssr: false })

/** Nombre del agente en la interfaz. */
const ASSISTANT_NAME = "IA de Lenio"
/** Ancho de la barra abierta. */
const DOCK_WIDTH = "26rem"
/** Altura del botón y espacio que se deja arriba (barra superior) y abajo al arrastrarlo. */
const BUTTON_HEIGHT = 48
const TOP_LIMIT = 64
const BOTTOM_LIMIT = 16
const DEFAULT_TOP = 120

/**
 * Agente de Lenio: una barra a la derecha, debajo del navbar, que sale del borde y empuja el contenido (no lo tapa).
 * Está en todas las pantallas del espacio, menos en la portada, que ya lo muestra completo. Dice en qué pantalla
 * está la persona. El botón se pega al borde de la barra y se puede subir o bajar.
 * Se monta en la ranura `aside` del AppShell, junto al contenido.
 */
export function FloatingAssistant() {
  const params = useParams()
  const nanoId = params?.nanoId as string
  const pathname = usePathname()
  const router = useRouter()
  const { data: templates } = useTemplates()
  const { createFromPrompt } = useLabCreate()
  const chat = useAiChat({ workspaceId: nanoId })
  const gate = useAiGate(nanoId)

  const open = useAssistantStore((s) => s.open)
  const setOpen = useAssistantStore((s) => s.setOpen)
  const buttonTop = useAssistantStore((s) => s.buttonTop)
  const setButtonTop = useAssistantStore((s) => s.setButtonTop)
  const [historyView, setHistoryView] = useState(false)
  const [composerKey, setComposerKey] = useState(0)
  const [dragging, setDragging] = useState(false)
  // Lo guardado se aplica sin animación: si la barra estaba cerrada, no debe verse cerrándose al cargar la página.
  const [restored, setRestored] = useState(false)
  const drag = useRef<{ startY: number; startTop: number; moved: boolean } | null>(null)
  const activeClass = useClaseStore((s) => s.active)

  // Recuerda si la barra estaba abierta y dónde dejó la persona el botón.
  useEffect(() => {
    void useAssistantStore.persist.rehydrate()
    const id = window.setTimeout(() => setRestored(true), 0)
    return () => window.clearTimeout(id)
  }, [])

  const docs = useMemo(() => templates ?? [], [templates])

  if (!nanoId || pathname === `/w/${nanoId}`) return null

  const segments = pathname.split("/").filter(Boolean)
  const context = resolveAssistantContext(pathname, {
    className: activeClass?.nombre,
    classGrade: activeClass?.grado,
    documentName: segments[2] === "lab" ? docs.find((d) => d.nanoId === segments[3])?.nombre : undefined,
  })

  const clampTop = (top: number) => Math.min(Math.max(top, TOP_LIMIT), window.innerHeight - BUTTON_HEIGHT - BOTTOM_LIMIT)
  const top = buttonTop ?? DEFAULT_TOP

  const toggleOpen = () => {
    if (open) setHistoryView(false)
    setOpen(!open)
  }

  const onPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { startY: e.clientY, startTop: top, moved: false }
  }
  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const state = drag.current
    if (!state) return
    const delta = e.clientY - state.startY
    if (!state.moved && Math.abs(delta) < 4) return
    state.moved = true
    setDragging(true)
    setButtonTop(clampTop(state.startTop + delta))
  }
  const onPointerUp = () => {
    const state = drag.current
    drag.current = null
    setDragging(false)
    if (state && !state.moved) toggleOpen()
  }
  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault()
      setButtonTop(clampTop(top - 24))
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      setButtonTop(clampTop(top + 24))
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      toggleOpen()
    }
  }

  const openHistory = () => {
    setHistoryView(true)
  }

  const submit = async (value: ComposerSubmit) => {
    // Con un tipo de documento elegido se crea en el lienzo; sin tipo, es una conversación con IA de Lenio.
    if (value.kind) {
      setOpen(false)
      await createFromPrompt(value)
      return
    }
    gate.guard(() => void chat.send(value.prompt, { modelId: value.model || null, skills: value.skills, context: { screen: segments[2] ?? "home", classId: segments[2] === "classes" ? segments[3] : undefined, documentId: segments[2] === "lab" ? segments[3] : undefined } }))
  }
  const hasConversation = chat.messages.length > 0

  const openChat = (id: string) => {
    // Se vuelve al chat cuando la conversación ya cargó, para que no se vea la pantalla vacía.
    chat.load(id).then(() => setHistoryView(false)).catch(() => sileo.error({ title: "No se pudo abrir la conversación", description: "Inténtalo de nuevo." }))
  }

  const openConversation = (conversation: LabConversation) => {
    if (!conversation.documentNanoId || !docs.some((d) => d.nanoId === conversation.documentNanoId)) {
      sileo.error({ title: "El documento ya no existe", description: "Se eliminó después de esta conversación." })
      return
    }
    setOpen(false)
    router.push(`/w/${nanoId}/lab/${conversation.documentNanoId}`)
  }

  return (
    <>
      <aside
        aria-label={ASSISTANT_NAME}
        inert={!open}
        onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        style={{ width: open ? `min(${DOCK_WIDTH}, 100vw)` : 0 }}
        className={cn(
          "h-full shrink-0 overflow-hidden bg-card",
          restored && "transition-[width] duration-300 ease-out",
          open && "border-l border-border max-lg:absolute max-lg:inset-y-0 max-lg:right-0 max-lg:z-40 max-lg:shadow-2xl"
        )}
      >
        <div className="flex h-full flex-col" style={{ width: `min(${DOCK_WIDTH}, 100vw)` }}>
          {historyView ? (
            <AssistantHistoryDrawer embedded open workspaceId={nanoId} activeChatId={chat.conversationId} onOpenChat={openChat} onChatDeleted={(id) => id === chat.conversationId && chat.reset()} onOpenChange={(value) => !value && setHistoryView(false)} onNew={() => { chat.reset(); setComposerKey((k) => k + 1); setHistoryView(false) }} onOpen={openConversation} />
          ) : (
            <>
              <header className="flex items-center gap-2.5 border-b border-border px-4 py-3">
                <LenioIaLogo className="size-9" />
                <div className="min-w-0 flex-1 leading-tight">
                  <h2 className="text-sm font-semibold text-foreground">{ASSISTANT_NAME}</h2>
                  <p className="text-xs text-muted-foreground">Tu asistente de Lenio</p>
                </div>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button type="button" variant="ghost" size="icon-sm" onClick={openHistory} aria-label="Conversaciones" className="text-muted-foreground">
                      <History className="size-4" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom">Conversaciones</TooltipContent>
                </Tooltip>
                {hasConversation && (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button type="button" variant="ghost" size="icon-sm" onClick={() => { chat.reset(); setComposerKey((k) => k + 1) }} aria-label="Nueva conversación" className="text-muted-foreground">
                        <SquarePen className="size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side="bottom">Nueva conversación</TooltipContent>
                  </Tooltip>
                )}
                <Button type="button" variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Cerrar" className="text-muted-foreground">
                  <X className="size-4" />
                </Button>
              </header>

              {hasConversation ? (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="min-h-0 flex-1">
                    <AiConversation chat={chat} workspaceId={nanoId} />
                  </div>
                  <div className="flex flex-col gap-2 p-4 pt-2">
                    <AssistantComposer key={composerKey} onSubmit={submit} compact inConversation isResponding={chat.isStreaming} onStop={chat.stop} />
                    <AiCreditsNote workspaceId={nanoId} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-end gap-8 overflow-y-auto p-4">
                  <div className="flex flex-col items-center gap-2 text-center">
                    <LenioIaLogo className="size-16" />
                    <p className="text-base font-semibold text-foreground">¿En qué te puedo ayudar?</p>
                    <p className="rounded-lg bg-muted px-3 py-1.5 text-sm text-foreground">{context.message}</p>
                  </div>
                  <AssistantComposer key={composerKey} onSubmit={submit} compact />
                </div>
              )}
            </>
          )}
        </div>
      </aside>

      {/* Pestaña pegada al borde: con la barra abierta queda en su orilla izquierda. Se arrastra hacia arriba o abajo. */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={open ? `Cerrar ${ASSISTANT_NAME}` : `Abrir ${ASSISTANT_NAME}`}
            aria-expanded={open}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onKeyDown={onKeyDown}
            style={{ top, right: open ? `min(${DOCK_WIDTH}, 100vw)` : 0, height: BUTTON_HEIGHT, touchAction: "none" }}
            className={cn(
              "group fixed z-50 flex w-12 items-center justify-center gap-0.5 rounded-l-xl border border-r-0 border-border bg-card shadow-md outline-none select-none",
              restored ? "transition-[right,background-color] duration-300 ease-out" : "transition-colors",
              "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
              dragging ? "cursor-grabbing" : "cursor-grab",
              open && "max-lg:hidden"
            )}
          >
            <GripVertical className="size-3 text-muted-foreground/60 group-hover:text-muted-foreground" aria-hidden="true" />
            <LenioIaLogo className="size-7" />
          </button>
        </TooltipTrigger>
        <TooltipContent side="left">{open ? "Cerrar" : ASSISTANT_NAME} · arrastra para moverlo</TooltipContent>
      </Tooltip>
      {gate.dialog}
    </>
  )
}
