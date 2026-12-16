import { notFound } from "next/navigation"
import { AuthProvider } from "@/components/providers/auth-provider"
import { OnboardingPreview } from "@/components/onboarding/onboarding-preview"

/** Solo en desarrollo: recorre el onboarding sin crear cuenta ni guardar nada en el servidor. */
export default function OnboardingPreviewPage() {
  if (process.env.NODE_ENV === "production") notFound()

  return (
    <AuthProvider>
      <OnboardingPreview />
    </AuthProvider>
  )
}
