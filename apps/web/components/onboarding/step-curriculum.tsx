"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import {
  useAvailableAreas,
  useProvisionCurricularPolicies,
} from "@/hooks/onboarding/use-onboarding"
import { Button } from "@workspace/ui/components/button"
import {
  Check,
  BookOpen,
  Calculator,
  Atom,
  Globe,
  Languages,
  Activity,
  Palette,
  Laptop,
  Scale,
  Sparkles,
  Brain,
  ArrowRight,
  ArrowLeft,
  CheckSquare2,
  Square,
  Loader2,
  FileText,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

const ICON_MAP: Record<string, React.ElementType> = {
  calculator: Calculator,
  "book-open": BookOpen,
  atom: Atom,
  globe: Globe,
  languages: Languages,
  activity: Activity,
  palette: Palette,
  laptop: Laptop,
  scale: Scale,
  sparkles: Sparkles,
  brain: Brain,
}

export const StepCurriculum: React.FC = () => {
  const { formData, updateFormData, nextStep, prevStep } = useOnboardingStore()
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)

  const effectiveWorkspaceId =
    formData.createdWorkspacePublicId ||
    activeWorkspace?.publicId ||
    activeWorkspace?.nanoId ||
    user?.primaryWorkspaceId ||
    undefined

  const { data: areas = [], isLoading } = useAvailableAreas(
    formData.country || "CO",
    effectiveWorkspaceId
  )
  const provisionMutation = useProvisionCurricularPolicies()
  const [provisionFailed, setProvisionFailed] = useState(false)

  const [selectedCodes, setSelectedCodes] = useState<string[]>(
    formData.selectedAreaCodes && formData.selectedAreaCodes.length > 0
      ? formData.selectedAreaCodes
      : ["MAT", "LEN", "CN"]
  )

  const toggleArea = (code: string) => {
    setSelectedCodes((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]
    );
  };

  const handleSelectAll = () => {
    if (selectedCodes.length === areas.length) {
      setSelectedCodes([])
    } else {
      setSelectedCodes(areas.map((a) => a.code))
    }
  }

  const handleContinue = async () => {
    updateFormData({
      selectedAreaCodes: selectedCodes,
    })

    if (selectedCodes.length > 0) {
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
    }

    nextStep()
  }

  if (isLoading) {
    return (
      <div className="py-20 flex flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="size-8 animate-spin text-primary" />
        <p className="text-sm font-medium">Cargando áreas de enseñanza...</p>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto w-full">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-center sm:text-left">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-foreground">
            ¿Qué asignaturas impartes?
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            Aprovisionaremos automáticamente la política curricular oficial vigente para tus áreas.
          </p>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleSelectAll}
          className="h-8 text-xs gap-1.5 shrink-0 rounded-xl self-center sm:self-auto"
        >
          {selectedCodes.length === areas.length && areas.length > 0 ? (
            <>
              <Square className="size-3.5" /> Deseleccionar todo
            </>
          ) : (
            <>
              <CheckSquare2 className="size-3.5" /> Seleccionar todas
            </>
          )}
        </Button>
      </div>

      {/* Grid de Áreas Visuales */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5 max-h-[460px] overflow-y-auto pr-1">
        {areas.map((area) => {
          const isSelected = selectedCodes.includes(area.code)
          const IconComponent = ICON_MAP[area.icon] || BookOpen

          return (
            <div
              key={area.code}
              onClick={() => toggleArea(area.code)}
              className={cn(
                "relative cursor-pointer rounded-2xl border-2 p-4 transition-all duration-200 hover:shadow-md flex flex-col justify-between select-none",
                isSelected
                  ? "border-sky-600 bg-sky-500/5 ring-2 ring-sky-500/20 shadow-xs"
                  : "border-border bg-card hover:border-border/80 hover:bg-muted/20"
              )}
            >
              <div className="flex items-start justify-between">
                <div
                  className="size-11 rounded-xl flex items-center justify-center text-white shadow-xs"
                  style={{ backgroundColor: area.color || "#0284C7" }}
                >
                  <IconComponent className="size-5.5" />
                </div>

                <div
                  className={cn(
                    "size-6 rounded-full flex items-center justify-center border transition-all",
                    isSelected
                      ? "bg-sky-600 border-sky-600 text-white shadow-xs"
                      : "border-muted-foreground/30 bg-background"
                  )}
                >
                  {isSelected && <Check className="size-3.5 stroke-[3]" />}
                </div>
              </div>

              <div className="mt-3.5 space-y-1">
                <div className="flex items-center justify-between gap-1.5">
                  <h3 className="font-bold text-sm text-foreground truncate">
                    {area.name}
                  </h3>
                  {area.documentCount > 0 && (
                    <span className="text-[10px] text-muted-foreground flex items-center gap-0.5 shrink-0 bg-muted/60 px-1.5 py-0.5 rounded-md">
                      <FileText className="size-2.5" />
                      {area.documentCount} {area.documentCount === 1 ? "doc" : "docs"}
                    </span>
                  )}
                </div>

                <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                  {area.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {provisionFailed && (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive-subtle p-3 text-sm text-destructive">
          No pudimos preparar tu carpeta de política curricular. Puedes reintentarlo o continuar y agregarla después.
        </div>
      )}

      {/* Botones de Navegación */}
      <div className="flex items-center justify-between pt-3">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          disabled={provisionMutation.isPending}
          className="h-10 text-xs gap-1.5 rounded-xl"
        >
          <ArrowLeft className="size-3.5" />
          Atrás
        </Button>

        {provisionFailed && (
          <Button type="button" variant="ghost" onClick={nextStep} disabled={provisionMutation.isPending} className="h-10 text-xs rounded-xl">
            Continuar sin la carpeta
          </Button>
        )}
        <Button
          type="button"
          onClick={handleContinue}
          disabled={selectedCodes.length === 0 || provisionMutation.isPending}
          className="h-10 text-xs font-semibold !bg-[#19303E] !text-white rounded-xl gap-2 shadow-xs transition-all hover:opacity-90 px-6"
        >
          {provisionMutation.isPending ? (
            "Configurando..."
          ) : (
            <>
              <span>{provisionFailed ? "Reintentar" : "Continuar"}</span>
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
