"use client"

import { Fragment, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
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

/** Propuesta del asistente que cambia algo en Lenio: nada se hace hasta que la persona la aprueba. */
function ActionCard({ action, onResolve }: { action: AiPendingActionView; onResolve: Props["onResolveAction"] }) {
  const params = useParams()
  const nanoId = params?.nanoId as string | undefined
  const pending = action.status === "pending"
  const approving = action.status === "approving"

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-3 text-sm">
      <p className="font-medium text-foreground">{action.summary}</p>

      {action.fields && action.fields.length > 0 && (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
          {action.fields.map((field) => (
            <Fragment key={field.label}>
              <dt className="text-muted-foreground">{field.label}</dt>
              <dd className="min-w-0 wrap-break-word text-foreground">{field.value}</dd>
            </Fragment>
          ))}
        </dl>
      )}

      {action.errorMessage && (
        <Marker role="alert" className="text-destructive">
          <MarkerIcon>
            <AlertCircle />
          </MarkerIcon>
          <MarkerContent>{action.errorMessage}</MarkerContent>
        </Marker>
      )}

      {(pending || approving) && (
        <div className="flex gap-2">
          <Button size="sm" disabled={approving} onClick={() => onResolve(action, "confirm")}>
            {approving && <Spinner />}
            Aprobar
          </Button>
          <Button size="sm" variant="outline" disabled={approving} onClick={() => onResolve(action, "reject")}>
            Cancelar
          </Button>
        </div>
      )}

      {action.status === "approved" && (
        <Marker>
          <MarkerIcon>
            <CheckCircle2 className="text-primary" />
          </MarkerIcon>
          <MarkerContent>
            {action.resultMessage ?? "Hecho."}
            {action.resultEntityType === "calendarEvent" && nanoId && (
              <>
                {" "}
                <Link href={`/w/${nanoId}/calendar`} className="text-primary underline underline-offset-3 hover:text-primary/80">
                  Ver en la agenda
                </Link>
              </>
            )}
          </MarkerContent>
        </Marker>
      )}
      {action.status === "rejected" && (
        <Marker>
          <MarkerIcon>
            <XCircle />
          </MarkerIcon>
          <MarkerContent>Cancelada. No se hizo ningún cambio.</MarkerContent>
        </Marker>
      )}
      {action.status === "expired" && (
        <Marker>
          <MarkerIcon>
            <XCircle />
          </MarkerIcon>
          <MarkerContent>Esta propuesta venció. Pídesela de nuevo a IA de Lenio.</MarkerContent>
        </Marker>
      )}
      {action.status === "failed" && !action.errorMessage && (
        <Marker>
          <MarkerIcon>
            <XCircle />
          </MarkerIcon>
          <MarkerContent>No se pudo completar.</MarkerContent>
        </Marker>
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

        {message.actions.filter((action) => !action.hidden).map((action) => (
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
