"use client"

import { Fragment, useState } from "react"
import { AlertCircle, Check, CheckCircle2, Copy, RotateCcw, Square, XCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Bubble, BubbleContent } from "@workspace/ui/components/bubble"
import { Marker, MarkerContent, MarkerIcon } from "@workspace/ui/components/marker"
import { Message, MessageAvatar, MessageContent, MessageFooter } from "@workspace/ui/components/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@workspace/ui/components/message-scroller"
import { Spinner } from "@workspace/ui/components/spinner"
import { AiMarkdown } from "@/components/application/assistant/ai-markdown"
import { LenioIaLogo } from "@/components/application/assistant/lenio-ia-logo"
import { useToday } from "@/hooks/use-today"
import type { AiPendingActionView, AiThreadMessage, AiToolStep } from "@/types/ai"

interface Props {
  messages: AiThreadMessage[]
  onRetry: () => void
  onResolveAction: (action: AiPendingActionView, decision: "confirm" | "reject") => void
}

/** Día local ("YYYY-MM-DD") de una fecha ISO. */
function dayKey(iso: string): string {
  const d = new Date(iso)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
}

/** "Hoy", "Ayer" o la fecha escrita ("15 de diciembre"; con el año si no es el actual). */
function dayLabel(key: string, today: string): string {
  if (key === today) return "Hoy"
  const [y, m, d] = today.split("-").map(Number)
  const yesterday = new Date(y!, m! - 1, d! - 1)
  if (key === dayKey(yesterday.toISOString())) return "Ayer"
  const [ky, km, kd] = key.split("-").map(Number)
  return new Intl.DateTimeFormat("es", { day: "numeric", month: "long", ...(ky === y ? {} : { year: "numeric" }) }).format(new Date(ky!, km! - 1, kd!))
}

/** Hilo de la conversación con IA de Lenio: mensajes, pasos de herramientas como Marker y acciones por aprobar. */
export function AiChatThread({ messages, onRetry, onResolveAction }: Props) {
  const today = useToday()
  // defaultScrollPosition="end": al abrir una conversación guardada se muestra lo último, no lo primero.
  return (
    <MessageScrollerProvider defaultScrollPosition="end">
      <MessageScroller>
        <MessageScrollerViewport>
          <MessageScrollerContent className="px-4 py-4">
            {messages.map((message, index) => {
              // La fecha aparece al empezar la conversación y cada vez que cambia el día.
              const day = dayKey(message.createdAt)
              const startsDay = index === 0 || dayKey(messages[index - 1]!.createdAt) !== day
              return (
                <Fragment key={message.id}>
                  {startsDay && (
                    <MessageScrollerItem>
                      <Marker variant="separator">
                        <MarkerContent>{dayLabel(day, today)}</MarkerContent>
                      </Marker>
                    </MessageScrollerItem>
                  )}
                  <MessageScrollerItem scrollAnchor={message.role === "user" && index === messages.length - 2}>
                    {message.role === "user" ? (
                      <UserMessage message={message} />
                    ) : (
                      <AssistantMessage message={message} isLast={index === messages.length - 1} onRetry={onRetry} onResolveAction={onResolveAction} />
                    )}
                  </MessageScrollerItem>
                </Fragment>
              )
            })}
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
  )
}

function UserMessage({ message }: { message: AiThreadMessage }) {
  return (
    <Message align="end">
      <MessageContent>
        <Bubble variant="secondary" align="end">
          <BubbleContent className="whitespace-pre-wrap">{message.content}</BubbleContent>
        </Bubble>
      </MessageContent>
    </Message>
  )
}

function StepMarker({ step }: { step: AiToolStep }) {
  if (step.status === "running") {
    return (
      <Marker role="status">
        <MarkerIcon>
          <Spinner />
        </MarkerIcon>
        <MarkerContent className="shimmer">{step.summary}</MarkerContent>
      </Marker>
    )
  }
  return (
    <Marker>
      <MarkerIcon>{step.status === "done" ? <CheckCircle2 /> : <XCircle className="text-destructive" />}</MarkerIcon>
      <MarkerContent>{step.summary}</MarkerContent>
    </Marker>
  )
}

function ActionCard({ action, onResolve }: { action: AiPendingActionView; onResolve: Props["onResolveAction"] }) {
  const resolved = action.status !== "pending"
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3 text-sm">
      <p className="text-foreground">{action.summary}</p>
      {resolved ? (
        <Marker>
          <MarkerIcon>{action.status === "approved" ? <CheckCircle2 /> : <XCircle />}</MarkerIcon>
          <MarkerContent>{action.status === "approved" ? "Aprobada" : action.status === "rejected" ? "Cancelada" : "No se pudo completar"}</MarkerContent>
        </Marker>
      ) : (
        <div className="flex gap-2">
          <Button size="sm" onClick={() => onResolve(action, "confirm")}>
            Aprobar
          </Button>
          <Button size="sm" variant="outline" onClick={() => onResolve(action, "reject")}>
            Cancelar
          </Button>
        </div>
      )}
    </div>
  )
}

interface AssistantProps extends Omit<Props, "messages"> {
  message: AiThreadMessage
  isLast: boolean
}

function AssistantMessage({ message, isLast, onRetry, onResolveAction }: AssistantProps) {
  const [copied, setCopied] = useState(false)
  const waiting = message.status === "streaming" && !message.content && !message.steps.some((s) => s.status === "running")

  const copy = async () => {
    await navigator.clipboard.writeText(message.content)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  return (
    <Message>
      <MessageAvatar className="self-start bg-transparent group-has-data-[slot=message-footer]/message:translate-y-0">
        <LenioIaLogo className="size-7 shrink-0" />
      </MessageAvatar>
      <MessageContent className="gap-2">
        {message.steps.map((step, i) => (
          <StepMarker key={`${step.name}-${i}`} step={step} />
        ))}

        {waiting && (
          <Marker role="status">
            <MarkerIcon>
              <Spinner />
            </MarkerIcon>
            <MarkerContent className="shimmer">Pensando…</MarkerContent>
          </Marker>
        )}

        {message.content && (
          <Bubble variant="ghost">
            <BubbleContent>
              <AiMarkdown>{message.content}</AiMarkdown>
            </BubbleContent>
          </Bubble>
        )}

        {message.actions.map((action) => (
          <ActionCard key={action.actionId} action={action} onResolve={onResolveAction} />
        ))}

        {message.status === "stopped" && (
          <Marker>
            <MarkerIcon>
              <Square />
            </MarkerIcon>
            <MarkerContent>Respuesta detenida</MarkerContent>
          </Marker>
        )}

        {message.status === "error" && message.error && (
          <Marker role="alert" className="text-destructive">
            <MarkerIcon>
              <AlertCircle />
            </MarkerIcon>
            <MarkerContent>{message.error.message}</MarkerContent>
          </Marker>
        )}
        {message.status !== "streaming" && (
          <MessageFooter>
            {message.content && (
              <Button variant="ghost" size="icon-sm" onClick={copy} aria-label="Copiar respuesta" className="text-muted-foreground">
                {copied ? <Check /> : <Copy />}
              </Button>
            )}
            {isLast && (message.status === "error" || message.status === "stopped") && (
              <Button variant="ghost" size="sm" onClick={onRetry} className="gap-1.5 text-muted-foreground">
                <RotateCcw className="size-4" />
                Reintentar
              </Button>
            )}
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  )
}
