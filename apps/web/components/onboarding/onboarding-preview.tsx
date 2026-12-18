"use client"

import React, { useEffect } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { OnboardingWizard } from "./onboarding-wizard"

const STEPS = ["Bienvenida", "Perfil", "Áreas", "Año escolar", "Espacio", "Primera experiencia"]

/** Vista de revisión: modo sin guardado y saltos directos entre pasos. */
export const OnboardingPreview: React.FC = () => {
  const { currentStep, setStep } = useOnboardingStore()

  useEffect(() => {
    useOnboardingStore.setState({ preview: true, currentStep: 1 })
    return () => useOnboardingStore.setState({ preview: false })
  }, [])

  return (
    <>
      <div className="fixed top-3 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-lg border border-border bg-card p-1 shadow-sm">
        <span className="px-2 text-xs text-muted-foreground">Vista previa · no guarda nada</span>
        {STEPS.map((label, i) => (
          <button
            key={label}
            type="button"
            onClick={() => setStep(i + 1)}
            className={`cursor-pointer rounded-md px-2 py-1 text-xs ${currentStep === i + 1 ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <OnboardingWizard />
    </>
  )
}
