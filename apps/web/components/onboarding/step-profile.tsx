"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useCompleteOnboarding } from "@/hooks/onboarding/use-onboarding"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Button } from "@workspace/ui/components/button"
import { Spinner } from "@workspace/ui/components/spinner"
import { Eye, EyeOff, ArrowRight } from "lucide-react"
import { sileo } from "sileo"
import { PASSWORD_LOGIN_ENABLED } from "@/lib/auth-features"
import { RequiredMark } from "./required-mark"
import { StepBody, StepFooter, StepHeader } from "./step-layout"

export const StepProfile: React.FC = () => {
  const { formData, updateFormData, nextStep, preview } = useOnboardingStore()
  const completeMutation = useCompleteOnboarding()

  const [firstName, setFirstName] = useState(formData.firstName || "")
  const [lastName, setLastName] = useState(formData.lastName || "")
  // Por ahora Lenio solo está disponible para Colombia.
  const country = "CO"
  const [password, setPassword] = useState(formData.password || "")
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName.trim() || !lastName.trim() || !country) {
      sileo.error({
        title: "Campos requeridos",
        description: "Ingresa tu nombre, apellido y país para continuar.",
      })
      return
    }

    // Sin ingreso con contraseña, no se pide ni se envía
    const pwd = PASSWORD_LOGIN_ENABLED ? password || undefined : undefined

    updateFormData({ firstName: firstName.trim(), lastName: lastName.trim(), country, password: pwd })

    if (preview) {
      nextStep()
      return
    }

    try {
      const data = await completeMutation.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        country,
        password: pwd,
      })
      // El espacio personal se crea aquí: los pasos siguientes (currículo y primera clase) trabajan sobre él.
      const workspaceId = data?.defaultWorkspace?.publicId
      if (workspaceId) {
        updateFormData({ createdWorkspacePublicId: workspaceId, createdWorkspaceNanoId: data?.defaultWorkspace?.nanoId || workspaceId })
      }
      nextStep()
    } catch {
      // Handled in mutation onError
    }
  }

  const isPending = completeMutation.isPending

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex min-h-0 w-full max-w-md flex-1 flex-col">
      <StepBody>
      <StepHeader title="Completa tu perfil" description="Cuéntanos quién eres." />

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="onboarding-first-name">Nombres <RequiredMark /></Label>
          <Input id="onboarding-first-name" type="text" required maxLength={50} autoFocus autoComplete="given-name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="onboarding-last-name">Apellidos <RequiredMark /></Label>
          <Input id="onboarding-last-name" type="text" required maxLength={50} autoComplete="family-name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>

        {PASSWORD_LOGIN_ENABLED && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="onboarding-password">Contraseña de acceso</Label>
              <span className="text-xs text-muted-foreground">Opcional</span>
            </div>
            <div className="relative">
              <Input
                id="onboarding-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="pr-10"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setShowPassword((v) => !v)} className="absolute top-1/2 right-1 -translate-y-1/2 text-muted-foreground">
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                <span className="sr-only">{showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}</span>
              </Button>
            </div>
          </div>
        )}
      </div>

      <p className="text-xs text-muted-foreground">
        <RequiredMark /> Obligatorio
      </p>
      </StepBody>

      <StepFooter>
      <span />
      <Button type="submit" disabled={isPending || !firstName.trim() || !lastName.trim() }>
        {isPending ? (
          <Spinner />
        ) : (
          <>
            Continuar
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>
      </StepFooter>
    </form>
  )
}
