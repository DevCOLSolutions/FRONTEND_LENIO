"use client"

import React from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { Check } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

/** `step` es el paso del recorrido (1 es la bienvenida, que no lleva indicador). */
const STEPS = [
  { step: 2, title: "Perfil", description: "Tus datos" },
  { step: 3, title: "Tus áreas", description: "Lo que enseñas" },
  { step: 4, title: "Año escolar", description: "Tu calendario" },
  { step: 5, title: "Tu espacio", description: "Dónde trabajas" },
]

export const OnboardingStepper: React.FC = () => {
  const { currentStep } = useOnboardingStore()

  if (currentStep < 2 || currentStep > 5) return null

  return (
    <ol className="flex w-full items-center gap-3" aria-label="Pasos de configuración">
      {STEPS.map((s, index) => {
        const isCompleted = currentStep > s.step
        const isCurrent = currentStep === s.step
        const isLast = index === STEPS.length - 1

        return (
          <li key={s.step} aria-current={isCurrent ? "step" : undefined} className={cn("flex items-center gap-3", !isLast && "flex-1")}>
            <span
              className={cn(
                "flex size-8 shrink-0 items-center justify-center rounded-full text-sm font-medium",
                isCurrent || isCompleted ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              )}
            >
              {isCompleted ? <Check className="size-4" /> : index + 1}
            </span>
            <span className="hidden min-w-0 sm:block">
              <span className={cn("block truncate text-sm font-medium", isCurrent || isCompleted ? "text-foreground" : "text-muted-foreground")}>{s.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{s.description}</span>
            </span>
            {!isLast && <span aria-hidden="true" className={cn("h-px flex-1", isCompleted ? "bg-primary" : "bg-border")} />}
          </li>
        )
      })}
    </ol>
  )
}
