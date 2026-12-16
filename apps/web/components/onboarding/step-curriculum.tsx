"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAvailableAreas, useProvisionCurricularPolicies } from "@/hooks/onboarding/use-onboarding"
import { Button } from "@workspace/ui/components/button"
import { Check, ArrowRight, ArrowLeft, CheckSquare2, Square, Loader2 } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { useWorkspaceGuideStore } from "@/store/workspace-guide-store"
import { DEFAULT_CLASS_ICON_ID, EMOJI_BY_ID } from "@/lib/icon-catalog/emoji-catalog"
import { StepBody, StepFooter, StepHeader } from "./step-layout"
import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"

/** El emoji de Lenio que representa el área, según su nombre. */
const areaEmoji = (name: string) => EMOJI_BY_ID.get(suggestClassEmojiId(name) ?? DEFAULT_CLASS_ICON_ID) ?? "📚"

export const StepCurriculum: React.FC = () => {
  const { formData, updateFormData, nextStep, prevStep, preview } = useOnboardingStore()
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)

  const effectiveWorkspaceId =
    formData.createdWorkspacePublicId || activeWorkspace?.publicId || activeWorkspace?.nanoId || user?.primaryWorkspaceId || undefined

  const { data: areas = [], isLoading } = useAvailableAreas(formData.country || "CO", effectiveWorkspaceId)
  const provisionMutation = useProvisionCurricularPolicies()
  const [provisionFailed, setProvisionFailed] = useState(false)

  const [selectedCodes, setSelectedCodes] = useState<string[]>(formData.selectedAreaCodes ?? [])

  const toggleArea = (code: string) => {
    setSelectedCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]))
  }

  const handleSelectAll = () => {
    setSelectedCodes(selectedCodes.length === areas.length ? [] : areas.map((a) => a.code))
  }

  const handleContinue = async () => {
    updateFormData({
      selectedAreaCodes: selectedCodes,
      selectedAreaNames: areas.filter((a) => selectedCodes.includes(a.code)).map((a) => a.name),
      areasSkipped: false,
    })

    if (selectedCodes.length > 0 && !preview) {
      try {
        await provisionMutation.mutateAsync({
          workspacePublicId: effectiveWorkspaceId,
          payload: { areaCodes: selectedCodes },
        })
      } catch {
        // No se sigue en silencio: se avisa y se ofrece reintentar o continuar sin la carpeta.
        setProvisionFailed(true)
        return
      }
      const guideId = formData.createdWorkspaceNanoId || activeWorkspace?.nanoId
      if (guideId) useWorkspaceGuideStore.getState().mark(guideId, "setupDone")
    }

    nextStep()
  }

  const handleSkip = () => {
    updateFormData({ selectedAreaCodes: [], selectedAreaNames: [], areasSkipped: true })
    nextStep()
  }

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm">Cargando tus áreas…</p>
      </div>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <StepBody>
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <StepHeader title="¿Qué áreas enseñas?" description="Prepararemos la política curricular oficial vigente para tus áreas." />

        <Button type="button" variant="outline" size="sm" onClick={handleSelectAll} className="shrink-0 gap-1.5 self-start">
          {selectedCodes.length === areas.length && areas.length > 0 ? (
            <>
              <Square className="size-4" /> Deseleccionar todo
            </>
          ) : (
            <>
              <CheckSquare2 className="size-4" /> Seleccionar todas
            </>
          )}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {areas.map((area) => {
          const isSelected = selectedCodes.includes(area.code)

          return (
            <button
              key={area.code}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleArea(area.code)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring",
                isSelected ? "border-primary bg-primary/5" : "border-border bg-card hover:bg-muted/40"
              )}
            >
              <span
                className="flex size-10 shrink-0 items-center justify-center rounded-lg text-xl"
                style={{ backgroundColor: area.color ? `${area.color}26` : "var(--muted)" }}
              >
                {areaEmoji(area.name)}
              </span>
              <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">{area.name}</span>
              <span
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                  isSelected ? "border-primary bg-primary text-primary-foreground" : "border-border bg-background"
                )}
              >
                {isSelected && <Check className="size-3" />}
              </span>
            </button>
          )
        })}
      </div>

      {provisionFailed && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-subtle p-3 text-sm text-destructive">
          No pudimos preparar tu carpeta de política curricular. Puedes reintentarlo o continuar y agregarla después.
        </div>
      )}

      </StepBody>

      <StepFooter>
        <Button type="button" variant="outline" onClick={prevStep} disabled={provisionMutation.isPending} className="gap-1.5">
          <ArrowLeft className="size-4" />
          Atrás
        </Button>

        <Button
          type="button"
          variant="ghost"
          onClick={provisionFailed ? nextStep : handleSkip}
          disabled={provisionMutation.isPending}
          className="ml-auto text-muted-foreground"
        >
          {provisionFailed ? "Continuar sin la carpeta" : "Hacerlo después"}
        </Button>
        <Button type="button" onClick={handleContinue} disabled={selectedCodes.length === 0 || provisionMutation.isPending} className="gap-2">
          {provisionMutation.isPending ? (
            "Preparando…"
          ) : (
            <>
              <span>{provisionFailed ? "Reintentar" : "Continuar"}</span>
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </StepFooter>
    </div>
  )
}
