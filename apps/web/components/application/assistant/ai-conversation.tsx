"use client"

import { sileo } from "sileo"
import { AiChatThread } from "@/components/application/assistant/ai-chat-thread"
import { useResolveAiAction, useAiUsage } from "@/hooks/ai/use-ai-queries"
import type { useAiChat } from "@/hooks/ai/use-ai-chat"
import type { AiPendingActionView } from "@/types/ai"

type Chat = ReturnType<typeof useAiChat>

interface Props {
  chat: Chat
  workspaceId: string
}

/** Conversación en curso con IA de Lenio: el hilo y la aprobación de las acciones que el asistente propone. */
export function AiConversation({ chat, workspaceId }: Props) {
  const resolve = useResolveAiAction(workspaceId)

  const onResolveAction = (action: AiPendingActionView, decision: "confirm" | "reject") => {
    resolve.mutate(
      { actionId: action.actionId, decision },
      {
        onSuccess: () => chat.markAction(action.actionId, decision === "confirm" ? "approved" : "rejected"),
        onError: () => {
          chat.markAction(action.actionId, "failed")
          sileo.error({ title: "No se pudo completar la acción", description: "Inténtalo de nuevo." })
        },
      }
    )
  }

  return <AiChatThread key={chat.epoch} messages={chat.messages} onRetry={chat.retry} onResolveAction={onResolveAction} />
}

/** Créditos que le quedan al espacio este mes. */
export function AiCreditsNote({ workspaceId }: { workspaceId: string }) {
  const { data } = useAiUsage(workspaceId)
  if (!data) return null
  return (
    <p className="text-center text-xs text-muted-foreground">
      Te quedan {Number.isInteger(data.remaining) ? data.remaining : data.remaining.toFixed(1)} de {data.planCredits} créditos de IA este mes.
    </p>
  )
}
