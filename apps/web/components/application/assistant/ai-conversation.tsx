"use client"

import { useQueryClient } from "@tanstack/react-query"
import { AiChatThread } from "@/components/application/assistant/ai-chat-thread"
import { useResolveAiAction } from "@/hooks/ai/use-ai-queries"
import type { useAiChat } from "@/hooks/ai/use-ai-chat"
import { toAiError } from "@/lib/ai/errors"
import type { AiActionOverrides, AiPendingActionView } from "@/types/ai"

type Chat = ReturnType<typeof useAiChat>

interface Props {
  chat: Chat
  workspaceId: string
}

/** Códigos con los que la acción ya no se puede aprobar (no tiene sentido reintentar). */
const FINAL_ERRORS: Record<string, AiPendingActionView["status"]> = {
  "Ai.ActionExpired": "expired",
  "Ai.ActionAlreadyResolved": "failed",
  "Ai.ActionNotFound": "failed",
  "Ai.ToolDisabled": "failed",
  "Ai.ToolStaleProposal": "failed",
}

/** Conversación en curso con IA de Lenio: el hilo y la aprobación de las acciones que el asistente propone. */
export function AiConversation({ chat, workspaceId }: Props) {
  const resolve = useResolveAiAction(workspaceId)
  const queryClient = useQueryClient()

  const onResolveAction = (action: AiPendingActionView, decision: "confirm" | "reject", overrides?: AiActionOverrides) => {
    chat.patchAction(action.actionId, { status: "approving", errorMessage: null })
    resolve.mutate(
      { actionId: action.actionId, decision, overrides },
      {
        onSuccess: (result) => {
          if (decision === "reject") {
            chat.patchAction(action.actionId, { status: "rejected" })
            return
          }
          chat.patchAction(action.actionId, {
            status: "approved",
            resultMessage: result?.resultMessage,
            resultEntityType: result?.resultEntityType,
            resultEntityId: result?.resultEntityId,
          })
          // Lo que se creó ya existe: se refresca lo que lo muestra.
          if (result?.resultEntityType === "calendarEvent") void queryClient.invalidateQueries({ queryKey: ["agenda-events"] })
          if (result?.resultEntityType === "gradingTemplate") void queryClient.invalidateQueries({ queryKey: ["grading-templates"] })
          if (result?.resultEntityType === "class") {
            void queryClient.invalidateQueries({ queryKey: ["classes"] })
            void queryClient.invalidateQueries({ queryKey: ["repository-nodes"] })
            void queryClient.invalidateQueries({ queryKey: ["repository-breadcrumbs"] })
          }
        },
        onError: (error) => {
          const { code, message } = toAiError(error)
          // Si no se pudo, la propuesta sigue pendiente para reintentar, salvo que ya no tenga arreglo.
          chat.patchAction(action.actionId, { status: FINAL_ERRORS[code] ?? "pending", errorMessage: message })
        },
      }
    )
  }

  return <AiChatThread messages={chat.messages} onRetry={chat.retry} onResolveAction={onResolveAction} onAnswerQuestionnaire={chat.answerQuestionnaire} onSend={(text) => void chat.send(text)} />
}

