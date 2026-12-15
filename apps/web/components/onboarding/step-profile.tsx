"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useCompleteOnboarding } from "@/hooks/onboarding/use-onboarding"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Button } from "@workspace/ui/components/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select"
import { User, Lock, Eye, EyeOff, Globe2, ArrowRight } from "lucide-react"
import { sileo } from "sileo"

const COUNTRIES = [
  { code: "CO", name: "Colombia", flag: "🇨🇴" },
  { code: "MX", name: "México", flag: "🇲🇽" },
  { code: "PE", name: "Perú", flag: "🇵🇪" },
  { code: "EC", name: "Ecuador", flag: "🇪🇨" },
  { code: "CL", name: "Chile", flag: "🇨🇱" },
  { code: "AR", name: "Argentina", flag: "🇦🇷" },
  { code: "ES", name: "España", flag: "🇪🇸" },
  { code: "US", name: "Estados Unidos", flag: "🇺🇸" },
]

export const StepProfile: React.FC = () => {
  const { formData, updateFormData, nextStep } = useOnboardingStore()
  const completeMutation = useCompleteOnboarding()

  const [firstName, setFirstName] = useState(formData.firstName || "")
  const [lastName, setLastName] = useState(formData.lastName || "")
  const [country, setCountry] = useState(formData.country || "CO")
  const [password, setPassword] = useState(formData.password || "")
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!firstName.trim() || !lastName.trim() || !country) {
      sileo.error({
        title: "Campos requeridos",
        description: "Por favor ingresa tu nombre, apellido y país para continuar.",
      })
      return
    }

    updateFormData({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      country,
      password: password || undefined,
    })

    try {
      const data = await completeMutation.mutateAsync({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        country,
        password: password || undefined,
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
    <form onSubmit={handleSubmit} className="space-y-6 max-w-md mx-auto w-full">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-bold text-foreground tracking-tight">
          Completa tu Perfil Docente
        </h2>
        <p className="text-xs text-muted-foreground">
          Ingresa tus datos personales y tu país para configurar tu política curricular oficial.
        </p>
      </div>

      <div className="space-y-4">
        {/* Nombres */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <User className="size-3.5 text-sky-600" />
            Nombre(s) *
          </Label>
          <Input
            type="text"
            required
            maxLength={50}
            placeholder="Ej. Carlos"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="bg-muted/30 border-border rounded-xl"
          />
        </div>

        {/* Apellidos */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <User className="size-3.5 text-sky-600" />
            Apellido(s) *
          </Label>
          <Input
            type="text"
            required
            maxLength={50}
            placeholder="Ej. Mendoza"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="bg-muted/30 border-border rounded-xl"
          />
        </div>

        {/* País (Obligatorio) */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Globe2 className="size-3.5 text-sky-600" />
            País del Currículo Oficial *
          </Label>
          <Select value={country} onValueChange={(val) => setCountry(val)}>
            <SelectTrigger className="bg-muted/30 border-border rounded-xl">
              <SelectValue placeholder="Selecciona tu país" />
            </SelectTrigger>
            <SelectContent className="bg-background">
              {COUNTRIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  <span className="mr-2">{c.flag}</span>
                  <span>{c.name}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Contraseña (Opcional si OTP) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Lock className="size-3.5 text-muted-foreground" />
              Contraseña de acceso
            </Label>
            <span className="text-[10px] text-muted-foreground">Opcional</span>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              minLength={6}
              placeholder="Crea una contraseña segura (mín. 6 caracteres)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="bg-muted/30 border-border rounded-xl pr-10"
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-1 top-1 size-8 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </Button>
          </div>
        </div>
      </div>

      <Button
        type="submit"
        disabled={isPending || !firstName.trim() || !lastName.trim() || !country}
        className="w-full h-10 text-xs font-medium !bg-[#19303E] !text-white rounded-xl gap-2 shadow-xs transition-all hover:opacity-90"
      >
        {isPending ? (
          "Guardando perfil..."
        ) : (
          <>
            <span>Continuar a Políticas Curriculares</span>
            <ArrowRight className="size-4" />
          </>
        )}
      </Button>
    </form>
  )
}
