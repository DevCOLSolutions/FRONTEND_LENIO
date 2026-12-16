"use client"

import { useAiUsage } from "@/hooks/ai/use-ai-queries"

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
