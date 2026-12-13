"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useCreateWorkspaceOnboarding } from "@/hooks/onboarding/use-onboarding"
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
import {
  UserCheck,
  School,
  Globe2,
  Clock,
  Coins,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"

const COUNTRIES = [
  { code: "CO", name: "Colombia", flag: "🇨🇴", currency: "COP", timezone: "America/Bogota" },
  { code: "MX", name: "México", flag: "🇲🇽", currency: "MXN", timezone: "America/Mexico_City" },
  { code: "PE", name: "Perú", flag: "🇵🇪", currency: "PEN", timezone: "America/Lima" },
  { code: "EC", name: "Ecuador", flag: "🇪🇨", currency: "USD", timezone: "America/Guayaquil" },
  { code: "CL", name: "Chile", flag: "🇨🇱", currency: "CLP", timezone: "America/Santiago" },
  { code: "AR", name: "Argentina", flag: "🇦🇷", currency: "ARS", timezone: "America/Argentina/Buenos_Aires" },
  { code: "ES", name: "España", flag: "🇪🇸", currency: "EUR", timezone: "Europe/Madrid" },
  { code: "US", name: "Estados Unidos", flag: "🇺🇸", currency: "USD", timezone: "America/New_York" },
]

export const StepWorkspace: React.FC = () => {
  const { formData, updateFormData, nextStep, prevStep } = useOnboardingStore()
  const createWsMutation = useCreateWorkspaceOnboarding()

  const [workspaceType, setWorkspaceType] = useState<1 | 2>(formData.workspaceType || 1)
  const [workspaceName, setWorkspaceName] = useState(
    formData.workspaceName || (formData.workspaceType === 2 ? "Colegio San José" : "Mi Espacio Docente")
  )
  const [country, setCountry] = useState(formData.country || "CO")
  const [timezone, setTimezone] = useState(
    formData.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Bogota"
  )
  const [currency, setCurrency] = useState(formData.currency || "COP")

  const handleCountryChange = (newCountryCode: string) => {
    setCountry(newCountryCode)
    const found = COUNTRIES.find((c) => c.code === newCountryCode)
    if (found) {
      setCurrency(found.currency)
      setTimezone(found.timezone)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!workspaceName.trim()) {
      sileo.error({
        title: "Nombre requerido",
        description: "Por favor asigna un nombre a tu espacio de trabajo.",
      })
      return
    }

    updateFormData({
      workspaceType,
      workspaceName: workspaceName.trim(),
      country,
      timezone,
      currency,
    })

    try {
      const res = await createWsMutation.mutateAsync({
        type: workspaceType,
        name: workspaceName.trim(),
        institutionName: workspaceType === 2 ? workspaceName.trim() : undefined,
        country,
        timezone,
        currency,
      })

      const publicId = res?.publicId || res?.nanoId || res?.id
      const nanoId = res?.nanoId || res?.publicId || res?.id

      if (publicId) {
        updateFormData({
          createdWorkspacePublicId: publicId,
          createdWorkspaceNanoId: nanoId,
        })
      }

      nextStep()
    } catch {
      // Handled in mutation
    }
  }

  const isPending = createWsMutation.isPending

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg mx-auto w-full">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-bold text-foreground tracking-tight">
          Configura tu Espacio de Trabajo
        </h2>
        <p className="text-xs text-muted-foreground">
          Define si usarás Lenio de forma individual o para tu institución educativa.
        </p>
      </div>

      {/* 1. Selector de Tarjetas Interactivas: Personal vs Institucional */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div
          onClick={() => {
            setWorkspaceType(1)
            if (workspaceName === "Colegio San José") setWorkspaceName("Mi Espacio Docente")
          }}
          className={cn(
            "p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-2 relative",
            workspaceType === 1
              ? "border-sky-600 bg-sky-500/5 shadow-xs"
              : "border-border bg-card hover:border-border/80 hover:bg-muted/30"
          )}
        >
          {workspaceType === 1 && (
            <CheckCircle2 className="size-4 text-sky-600 absolute top-3.5 right-3.5" />
          )}
          <div className="size-9 rounded-xl bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 flex items-center justify-center">
            <UserCheck className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Docente Personal</h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Ideal para gestionar tus propias clases, evaluaciones y notas de forma independiente.
            </p>
          </div>
        </div>

        <div
          onClick={() => {
            setWorkspaceType(2)
            if (workspaceName === "Mi Espacio Docente") setWorkspaceName("Colegio San José")
          }}
          className={cn(
            "p-4 rounded-2xl border-2 transition-all cursor-pointer space-y-2 relative",
            workspaceType === 2
              ? "border-sky-600 bg-sky-500/5 shadow-xs"
              : "border-border bg-card hover:border-border/80 hover:bg-muted/30"
          )}
        >
          {workspaceType === 2 && (
            <CheckCircle2 className="size-4 text-sky-600 absolute top-3.5 right-3.5" />
          )}
          <div className="size-9 rounded-xl bg-indigo-100 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 flex items-center justify-center">
            <School className="size-5" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-foreground">Institución / Colegio</h4>
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              Espacio centralizado para compartir currículo, directivos, docentes y comités escolares.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {/* Nombre del Espacio */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">
            {workspaceType === 2 ? "Nombre de la Institución Educativa *" : "Nombre de tu Espacio *"}
          </Label>
          <Input
            type="text"
            required
            placeholder={workspaceType === 2 ? "Ej. Colegio San José" : "Ej. Mi Espacio Docente"}
            value={workspaceName}
            onChange={(e) => setWorkspaceName(e.target.value)}
            className="bg-muted/30 border-border rounded-xl"
          />
        </div>

        {/* País y Moneda */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Globe2 className="size-3.5 text-muted-foreground" />
              País
            </Label>
            <Select value={country} onValueChange={handleCountryChange}>
              <SelectTrigger className="bg-muted/30 border-border rounded-xl">
                <SelectValue placeholder="Seleccionar país" />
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

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
              <Coins className="size-3.5 text-muted-foreground" />
              Moneda
            </Label>
            <Input
              type="text"
              readOnly
              value={currency}
              className="bg-muted/20 border-border rounded-xl cursor-default"
            />
          </div>
        </div>

        {/* Zona Horaria */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
            <Clock className="size-3.5 text-muted-foreground" />
            Zona Horaria
          </Label>
          <Input
            type="text"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            className="bg-muted/30 border-border rounded-xl font-mono"
          />
          <p className="text-[10px] text-muted-foreground">
            Detectada automáticamente según la configuración de tu navegador.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={prevStep}
          disabled={isPending}
          className="h-10 text-xs gap-1.5 rounded-xl"
        >
          <ArrowLeft className="size-3.5" />
          Atrás
        </Button>

        <Button
          type="submit"
          disabled={isPending || !workspaceName.trim()}
          className="flex-1 h-10 text-xs font-medium !bg-[#19303E] !text-white rounded-xl gap-2 shadow-xs transition-all hover:opacity-90"
        >
          {isPending ? (
            "Creando espacio..."
          ) : (
            <>
              <span>Continuar a Selección Curricular</span>
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
