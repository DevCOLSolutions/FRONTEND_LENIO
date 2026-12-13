"use client"

import React from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { OnboardingStepper } from "./onboarding-stepper"
import { StepProfile } from "./step-profile"
import { StepCurriculum } from "./step-curriculum"
import { StepClass } from "./step-class"
import { StepSuccess } from "./step-success"
import { Sparkles } from "lucide-react"

export const OnboardingWizard: React.FC = () => {
  const { currentStep } = useOnboardingStore()

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-background via-muted/20 to-background flex flex-col justify-between p-4 sm:p-8">
      {/* Header con Logo y Badge */}
      <header className="max-w-3xl mx-auto w-full flex items-center justify-between py-2">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-xl bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center text-white font-black text-sm shadow-xs">
            L
          </div>
          <span className="font-extrabold text-base tracking-tight text-foreground">
            Lenio <span className="text-sky-600 font-medium text-xs ml-1">OS</span>
          </span>
        </div>

        {currentStep <= 3 && (
          <div className="flex items-center gap-1 text-[11px] font-semibold text-muted-foreground bg-muted/60 px-2.5 py-1 rounded-full border border-border/50">
            <Sparkles className="size-3 text-sky-600" />
            <span>Paso {currentStep} de 3</span>
          </div>
        )}
      </header>

      {/* Contenedor Principal del Wizard */}
      <main className="max-w-3xl mx-auto w-full py-6 flex flex-col items-center">
        <div className="w-full bg-card/70 backdrop-blur-sm border border-border rounded-3xl p-6 sm:p-10 shadow-xl shadow-black/[0.02] space-y-8">
          {/* Stepper Superior */}
          <OnboardingStepper />

          {/* Renderizado de Pantalla Activa */}
          <div className="transition-all duration-300">
            {currentStep === 1 && <StepProfile />}
            {currentStep === 2 && <StepCurriculum />}
            {currentStep === 3 && <StepClass />}
            {currentStep === 4 && <StepSuccess />}
          </div>
        </div>
      </main>

      {/* Footer Minimalista */}
      <footer className="max-w-3xl mx-auto w-full text-center py-4 text-[11px] text-muted-foreground">
        <p>© 2026 Lenio EdTech. Plataforma de gestión educativa para docentes y colegios.</p>
      </footer>
    </div>
  )
}
