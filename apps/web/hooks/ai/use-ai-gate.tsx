"use client"

import { useRef, useState } from "react"
import { AiAccessDialog, type AiAccessReason } from "@/components/application/assistant/ai-access-dialog"
import { useAiConsent, useAiWorkspaceSettings } from "./use-ai-queries"

/**
 * Pide permiso antes de usar IA de Lenio. `guard(run)` ejecuta `run` si ya se puede usar; si falta activarla
 * en el espacio o aceptar el aviso, abre el diálogo y ejecuta `run` cuando la persona lo resuelve.
 * Si el servidor todavía no responde estas consultas, no se bloquea nada: el servidor es quien decide.
 */
export function useAiGate(workspaceId: string | undefined) {
  const consent = useAiConsent()
  const settings = useAiWorkspaceSettings(workspaceId)
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState<AiAccessReason>("consent")
  const pending = useRef<(() => void) | null>(null)

  const workspaceOff = settings.data ? !settings.data.isEnabled : false
  const needsConsent = consent.data ? consent.data.effectiveLevel === "None" : false

  const guard = (run: () => void) => {
    if (!workspaceOff && !needsConsent) return run()
    pending.current = run
    setReason(workspaceOff ? "workspace" : "consent")
    setOpen(true)
  }

  const onResolved = () => {
    // Si estaba apagado el espacio y además falta aceptar, se sigue con el aviso de datos.
    if (reason === "workspace" && needsConsent) return setReason("consent")
    setOpen(false)
    const run = pending.current
    pending.current = null
    run?.()
  }

  const dialog = (
    <AiAccessDialog
      open={open}
      reason={reason}
      workspaceId={workspaceId}
      consent={consent.data}
      settings={settings.data}
      onOpenChange={(value) => {
        setOpen(value)
        if (!value) pending.current = null
      }}
      onResolved={onResolved}
    />
  )

  return { guard, dialog }
}
