import React from "react"
import { Metadata } from "next"
import { AuthProvider } from "@/components/providers/auth-provider"
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard"

export const metadata: Metadata = {
  title: "Bienvenido a Lenio | Configuración Inicial",
  description: "Configura tu perfil docente y tus políticas curriculares oficiales.",
}

export default function OnboardingPage() {
  return (
    <AuthProvider>
      <OnboardingWizard />
    </AuthProvider>
  )
}
