"use client"

import React from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { User, BookOpen, GraduationCap, Check } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

const STEPS = [
  { step: 1, title: "Perfil", description: "Datos personales", icon: User },
  { step: 2, title: "Currículo", description: "Políticas oficiales", icon: BookOpen },
  { step: 3, title: "Primera Clase", description: "Opcional", icon: GraduationCap },
]

export const OnboardingStepper: React.FC = () => {
  const { currentStep } = useOnboardingStore()

  // Si está en pantalla de éxito (paso 4), no mostramos el stepper
  if (currentStep > 3) return null

  const progressPercent = ((currentStep - 1) / (STEPS.length - 1)) * 100

  return (
    <div className="w-full space-y-4">
      {/* Barra de Progreso Superior */}
      <div className="h-1.5 w-full bg-muted/60 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-sky-600 to-indigo-600 transition-all duration-500 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Lista de Pasos */}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {STEPS.map((s) => {
          const isCompleted = currentStep > s.step
          const isCurrent = currentStep === s.step
          const Icon = s.icon

          return (
            <div
              key={s.step}
              className={cn(
                "flex items-center gap-2.5 p-2.5 rounded-xl border transition-all text-left",
                isCurrent
                  ? "border-sky-500/40 bg-sky-500/5 text-foreground shadow-2xs ring-1 ring-sky-500/20"
                  : isCompleted
                  ? "border-emerald-500/30 bg-emerald-500/5 text-muted-foreground"
                  : "border-border/50 bg-muted/20 text-muted-foreground/60"
              )}
            >
              <div
                className={cn(
                  "size-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold transition-all",
                  isCurrent
                    ? "bg-sky-600 text-white shadow-xs"
                    : isCompleted
                    ? "bg-emerald-600 text-white"
                    : "bg-muted text-muted-foreground"
                )}
              >
                {isCompleted ? <Check className="size-3.5" /> : <Icon className="size-3.5" />}
              </div>

              <div className="hidden sm:block min-w-0">
                <p className="text-xs font-bold truncate leading-tight">{s.title}</p>
                <p className="text-[10px] text-muted-foreground truncate">{s.description}</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
