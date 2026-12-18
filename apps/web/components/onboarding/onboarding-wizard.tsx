"use client"

import React from "react"
import Image from "next/image"
import { BrandGlow } from "@workspace/ui/components/brand-glow"
import { useOnboardingStore } from "@/store/onboarding-store"
import { OnboardingStepper } from "./onboarding-stepper"
import { StepWelcome } from "./step-welcome"
import { StepProfile } from "./step-profile"
import { StepCurriculum } from "./step-curriculum"
import { StepSchoolYear } from "./step-school-year"
import { StepWorkspace } from "./step-workspace"
import { StepFirstExperience } from "./step-first-experience"

export const OnboardingWizard: React.FC<{ footer?: React.ReactNode }> = ({ footer }) => {
  const { currentStep } = useOnboardingStore()

  return (
    <div className="flex min-h-svh w-full flex-col items-center justify-center gap-4 bg-muted/30 p-4">
      {/* Mismo velo que el de los diálogos de la app */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-black/10" />
      {/* Alto fijo: el contenido no salta al pasar de un paso a otro. */}
      <main className="relative isolate z-10 flex h-[min(44rem,calc(100svh-4rem))] w-full max-w-4xl flex-col gap-6 overflow-hidden rounded-xl bg-popover p-6 shadow-2xl ring-1 ring-foreground/10 sm:p-10">
        <BrandGlow />
        <header className="flex items-center gap-2.5">
          <Image src="/LogoLenioSVG.svg" alt="" width={28} height={28} />
          <span className="font-heading text-xl font-semibold text-foreground">Lenio</span>
        </header>
        <OnboardingStepper />
        {/* La key reinicia la transición suave en cada paso. */}
        <div key={currentStep} className="flex min-h-0 flex-1 flex-col animate-in fade-in-0 slide-in-from-right-4 duration-300 sm:px-8">
          {currentStep === 1 && <StepWelcome />}
          {currentStep === 2 && <StepProfile />}
          {currentStep === 3 && <StepCurriculum />}
          {currentStep === 4 && <StepSchoolYear />}
          {currentStep === 5 && <StepWorkspace />}
          {currentStep === 6 && <StepFirstExperience />}
        </div>
      </main>

      <div className="relative z-10">{footer}</div>
    </div>
  )
}
