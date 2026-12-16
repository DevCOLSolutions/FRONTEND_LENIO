"use client"

import { Fragment } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AlertCircle, ArrowRight, CalendarClock, CalendarPlus, CalendarX2, CheckCircle2, TriangleAlert, XCircle } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Marker, MarkerContent, MarkerIcon } from "@workspace/ui/components/marker"
import { Spinner } from "@workspace/ui/components/spinner"
import { cn } from "@workspace/ui/lib/utils"
import { eventBannerColor, formatEventDate, formatEventTime, formatEventWhen, parseLocal } from "@/lib/ai/event-card"
import type { AiActionCard, AiPendingActionView } from "@/types/ai"

type Decision = "confirm" | "reject"

const OPERATION: Record<AiActionCard["operation"], { label: string; icon: typeof CalendarPlus }> = {
  create: { label: "Nuevo evento", icon: CalendarPlus },
  update: { label: "Cambiar evento", icon: CalendarClock },
  delete: { label: "Cancelar evento", icon: CalendarX2 },
}

/** Propuesta de IA de Lenio que espera aprobación: si trae tarjeta estructurada se ve como evento; si no, como lista de datos. */
export function AiActionCardView({ action, onResolve }: { action: AiPendingActionView; onResolve: (action: AiPendingActionView, decision: Decision) => void }) {
  const params = useParams()
  const nanoId = params?.nanoId as string | undefined
  const pending = action.status === "pending"
  const approving = action.status === "approving"
  const card = action.card ?? null
  const deleting = card?.operation === "delete"

  return (
    <div className="w-full max-w-sm overflow-hidden rounded-lg border border-border bg-card text-sm">
      {card ? (
        <EventBanner card={card} dimmed={action.status === "rejected" || action.status === "expired"} />
      ) : (
        <div className="flex flex-col gap-3 p-3">
          <p className="font-medium text-foreground">{action.summary}</p>
          {action.fields && action.fields.length > 0 && (
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
              {action.fields.map((field) => (
                <Fragment key={field.label}>
                  <dt className="text-muted-foreground">{field.label}</dt>
                  <dd className="min-w-0 wrap-break-word text-foreground">{field.value}</dd>
                </Fragment>
              ))}
            </dl>
          )}
        </div>
      )}

      {card && card.operation === "update" && card.changes && card.changes.length > 0 && (
        <ul className="flex flex-col gap-2 border-t border-border px-4 py-3">
          {card.changes.map((change) => (
            <li key={change.field} className="grid grid-cols-[5rem_1fr] items-start gap-x-3">
              <span className="pt-0.5 text-xs font-medium text-muted-foreground">{change.label}</span>
              <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-muted-foreground line-through decoration-muted-foreground/60">{change.before || "Sin dato"}</span>
                <ArrowRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                <span className="font-medium text-foreground">{change.after || "Sin dato"}</span>
              </span>
            </li>
          ))}
        </ul>
      )}

      {card?.conflict && (
        <div className="flex items-start gap-2 border-t border-border bg-muted/40 px-4 py-2.5 text-muted-foreground">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p className="min-w-0">
            Se cruza con <span className="font-medium text-foreground">{card.conflict.title}</span>
            {card.conflict.startLocal ? ` (${formatEventWhen(card.conflict.startLocal, card.conflict.endLocal, false)})` : ""}.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-3 border-t border-border p-3 empty:hidden">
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
            <Button size="sm" variant={deleting ? "destructive" : "default"} disabled={approving} onClick={() => onResolve(action, "confirm")}>
              {approving && <Spinner />}
              {deleting ? "Cancelar evento" : card?.operation === "update" ? "Aplicar cambios" : card ? "Crear evento" : "Aprobar"}
            </Button>
            <Button size="sm" variant="outline" disabled={approving} onClick={() => onResolve(action, "reject")}>
              {deleting ? "Conservarlo" : "Descartar"}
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
              {action.resultEntityType === "calendarEvent" && nanoId && !deleting && (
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
            <MarkerContent>Descartamos la propuesta. No hicimos ningún cambio.</MarkerContent>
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
            <MarkerContent>No pudimos completarla.</MarkerContent>
          </Marker>
        )}
      </div>
    </div>
  )
}

function EventBanner({ card, dimmed }: { card: AiActionCard; dimmed: boolean }) {
  const { event, operation } = card
  const color = eventBannerColor(event.type)
  const start = parseLocal(event.startLocal)
  const { label, icon: Icon } = OPERATION[operation]

  return (
    <div className={cn("flex flex-col gap-3 p-4", dimmed && "opacity-70")} style={{ backgroundColor: color.hex, color: color.text }}>
      <div className="flex items-center justify-between gap-3 text-xs font-medium">
        <span className="inline-flex items-center gap-1.5">
          <Icon className="size-4" aria-hidden />
          {label}
        </span>
        <span className="rounded-full border border-current/40 px-2 py-0.5">{event.typeLabel ?? event.type}</span>
      </div>
      <div className="flex items-center gap-3">
        {start && (
          <div className="flex w-14 shrink-0 flex-col items-center rounded-lg bg-background/95 py-1.5 text-foreground">
            <span className="text-[0.65rem] font-medium uppercase leading-none text-muted-foreground">{start.month}</span>
            <span className="text-2xl font-semibold leading-tight">{start.day}</span>
          </div>
        )}
        <div className="min-w-0">
          <p className={cn("text-base font-semibold wrap-break-word", operation === "delete" && "line-through decoration-current/60")}>{event.title}</p>
          <p className="text-sm opacity-90">{formatEventDate(event.startLocal)}</p>
          <p className="text-sm opacity-90">{formatEventTime(event.startLocal, event.endLocal, event.isAllDay)}</p>
        </div>
      </div>
    </div>
  )
}
