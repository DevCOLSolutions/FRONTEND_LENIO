"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { confirmationMessage } from "@/lib/ai/confirmation"
import type { AiPendingActionView } from "@/types/ai"

/** Mensaje de IA de Lenio al aprobar una propuesta, con el paso siguiente a un toque. Sale de un banco de frases, sin gastar créditos. */
export function AiActionConfirmation({ action, onFollowUp }: { action: AiPendingActionView; onFollowUp?: (message: string) => void }) {
  const [followed, setFollowed] = useState(false)
  const params = useParams()
  const nanoId = params?.nanoId as string | undefined
  const card = action.card ?? null
  if (action.status !== "approved" || !card) return null

  const message = confirmationMessage(card, action.actionId)
  if (!message) return null

  let link: { href: string; label: string } | null = null
  if (nanoId) {
    if (card.kind === "class" && action.resultEntityId) link = { href: `/w/${nanoId}/classes/${action.resultEntityId}`, label: "Abrir la clase" }
    else if (card.kind === "gradingTemplate" && !card.followUp) link = { href: `/w/${nanoId}/settings`, label: "Ver preferencias académicas" }
    else if (card.kind === "calendarEvent" && card.operation !== "delete") link = { href: `/w/${nanoId}/calendar`, label: "Ver en la agenda" }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <p className="text-sm text-foreground">{message}</p>
      {card.kind === "gradingTemplate" && card.followUp && onFollowUp && (
        <Button size="sm" disabled={followed} onClick={() => { setFollowed(true); onFollowUp(card.followUp!.message) }}>
          {card.followUp.label}
        </Button>
      )}
      {link && (
        <Button asChild size="sm" variant="outline">
          <Link href={link.href}>{link.label}</Link>
        </Button>
      )}
    </div>
  )
}
