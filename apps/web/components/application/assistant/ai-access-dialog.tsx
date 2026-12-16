"use client"

import { useState } from "react"
import { BriefcaseBusiness, Check, Loader2, MessageSquare, Sparkles } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { useSetAiConsent, useSetAiWorkspaceEnabled } from "@/hooks/ai/use-ai-queries"
import { AI_CONSENT_TEXT as T } from "@/lib/ai/consent-text"
import { getApiErrorMessage } from "@/lib/api/translator"
import { externalLinks } from "@/lib/links"
import type { AiConsent, AiWorkspaceSettings } from "@/types/ai"

export type AiAccessReason = "consent" | "workspace"

interface AiAccessDialogProps {
  open: boolean
  reason: AiAccessReason
  workspaceId: string | undefined
  consent: AiConsent | undefined
  settings: AiWorkspaceSettings | undefined
  onOpenChange: (open: boolean) => void
  /** Se llama cuando ya se puede usar la IA (aceptó el aviso o se activó el espacio). */
  onResolved: () => void
}

/** Aviso que aparece cuando IA de Lenio todavía no puede usarse: falta activarla en el espacio o aceptar el uso de datos. */
export function AiAccessDialog({ open, reason, workspaceId, consent, settings, onOpenChange, onResolved }: AiAccessDialogProps) {
  const setConsent = useSetAiConsent()
  const setEnabled = useSetAiWorkspaceEnabled(workspaceId)
  const [choice, setChoice] = useState<"WorkContext" | "Basic" | null>(null)

  const termsUrl = consent?.termsUrl || externalLinks.ceti.terms
  const privacyUrl = consent?.privacyUrl || externalLinks.ceti.privacy

  async function accept() {
    if (!consent || !choice) return
    try {
      await setConsent.mutateAsync({ level: choice, policyVersion: consent.currentPolicyVersion })
      onResolved()
    } catch (err) {
      sileo.error({ title: "No se pudo guardar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
    }
  }

  async function enableWorkspace() {
    try {
      await setEnabled.mutateAsync(true)
      onResolved()
    } catch (err) {
      sileo.error({ title: "No se pudo activar", description: getApiErrorMessage(err, "Inténtalo de nuevo."), duration: 5000 })
    }
  }

  if (reason === "workspace") {
    const unavailable = Boolean(settings?.unavailableReason) || settings?.workspaceType?.toLowerCase() === "institutional"
    const canManage = Boolean(settings?.canManage) && !unavailable
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{T.workspaceOffTitle}</DialogTitle>
            <DialogDescription>{unavailable ? T.workspaceUnavailable : canManage ? T.workspaceOffAdmin : T.workspaceOffMember}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {canManage ? "Ahora no" : "Entendido"}
            </Button>
            {canManage && (
              <Button type="button" onClick={enableWorkspace} disabled={setEnabled.isPending}>
                {setEnabled.isPending ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                Activar en este espacio
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    )
  }

  const busy = setConsent.isPending
  const OPTIONS = [
    { level: "Basic", icon: MessageSquare, ...T.options.Basic, badge: undefined },
    { level: "WorkContext", icon: BriefcaseBusiness, ...T.options.WorkContext },
  ] as const
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showGlow className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{T.title}</DialogTitle>
          <DialogDescription>{T.intro}</DialogDescription>
        </DialogHeader>
        <div role="radiogroup" aria-label="Qué puede usar IA de Lenio" className="space-y-3">
          {OPTIONS.map(({ level, icon: Icon, title, description, badge }) => {
            const selected = choice === level
            return (
              <button
                key={level}
                type="button"
                role="radio"
                aria-checked={selected}
                disabled={busy}
                onClick={() => setChoice(level)}
                className={cn(
                  "flex w-full items-start gap-3 rounded-lg border bg-card p-4 text-left transition-colors hover:bg-accent/50 focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none disabled:opacity-60",
                  selected ? "border-primary bg-primary/5 hover:bg-primary/5" : "border-border"
                )}
              >
                <Icon className={cn("mt-0.5 size-5 shrink-0", selected ? "text-primary" : "text-muted-foreground")} />
                <span className="min-w-0 flex-1 space-y-1">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{title}</span>
                    {badge && <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">{badge}</span>}
                  </span>
                  <span className="block text-sm text-muted-foreground">{description}</span>
                </span>
                <span aria-hidden className={cn("mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border", selected ? "border-primary bg-primary text-primary-foreground" : "border-border")}>
                  {selected && <Check className="size-3.5" />}
                </span>
              </button>
            )
          })}
        </div>
        <div className="space-y-1.5 text-sm text-muted-foreground">
          <p className="font-medium text-foreground">{T.never}</p>
          <p>{T.scope}</p>
          <p>
            {T.change}{" "}
            <a href={termsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              Términos de servicio
            </a>
            {" · "}
            <a href={privacyUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              Política de privacidad
            </a>
            .
          </p>
        </div>
        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)} disabled={busy}>
            Ahora no
          </Button>
          <Button type="button" onClick={accept} disabled={busy || !choice || !consent}>
            {busy && <Loader2 className="size-4 animate-spin" />}
            Continuar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
