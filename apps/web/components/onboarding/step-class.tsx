"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useCreateFirstClassOnboarding } from "@/hooks/onboarding/use-onboarding"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Button } from "@workspace/ui/components/button"
import {
  GraduationCap,
  Sparkles,
  Palette,
  ArrowLeft,
  Check,
  Calculator,
  BookOpen,
  Atom,
  Globe,
  Activity,
  Laptop,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

const COLOR_PRESETS = [
  { hex: "#3B82F6", label: "Azul" },
  { hex: "#8B5CF6", label: "Púrpura" },
  { hex: "#F59E0B", label: "Ámbar" },
  { hex: "#10B981", label: "Verde" },
  { hex: "#EF4444", label: "Rojo" },
  { hex: "#0D9488", label: "Turquesa" },
  { hex: "#EC4899", label: "Rosa" },
  { hex: "#6366F1", label: "Índigo" },
]

const ICON_PRESETS = [
  { id: "calculator", label: "Matemáticas", icon: Calculator },
  { id: "book-open", label: "Lenguaje / Humanidades", icon: BookOpen },
  { id: "atom", label: "Ciencias", icon: Atom },
  { id: "globe", label: "Sociales", icon: Globe },
  { id: "activity", label: "Deportes", icon: Activity },
  { id: "palette", label: "Artes", icon: Palette },
  { id: "laptop", label: "Tecnología", icon: Laptop },
]

export const StepClass: React.FC = () => {
  const { formData, updateFormData, nextStep, prevStep } = useOnboardingStore()
  const user = useAuthStore((s) => s.user)
  const activeWorkspace = useWorkspaceStore((s) => s.active)

  const effectiveWorkspaceId =
    formData.createdWorkspacePublicId ||
    activeWorkspace?.publicId ||
    activeWorkspace?.nanoId ||
    user?.primaryWorkspaceId ||
    ""

  const createClassMutation = useCreateFirstClassOnboarding()

  const [className, setClassName] = useState(formData.className || "Matemáticas 10°A")
  const [classColor, setClassColor] = useState(formData.classColor || "#3B82F6")
  const [classIcon, setClassIcon] = useState(formData.classIcon || "calculator")
  const [classDescription, setClassDescription] = useState(
    formData.classDescription || "Curso lectivo 2026"
  )

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!className.trim()) {
      nextStep()
      return
    }

    updateFormData({
      className: className.trim(),
      classColor,
      classIcon,
      classDescription: classDescription.trim(),
      skipClass: false,
    })

    try {
      await createClassMutation.mutateAsync({
        workspacePublicId: effectiveWorkspaceId,
        payload: {
          name: className.trim(),
          color: classColor,
          icon: classIcon,
          description: classDescription.trim() || undefined,
        },
      })
    } catch {
      // Proceed to finish even if class creation warning
    }

    nextStep()
  }

  const handleSkip = () => {
    updateFormData({ skipClass: true })
    nextStep()
  }

  const isPending = createClassMutation.isPending

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg mx-auto w-full">
      <div className="space-y-1.5 text-center sm:text-left">
        <h2 className="text-xl font-bold text-foreground tracking-tight flex items-center gap-2">
          <GraduationCap className="size-5 text-sky-600" />
          Crea tu Primera Clase (Opcional)
        </h2>
        <p className="text-xs text-muted-foreground">
          Estructuraremos automáticamente las carpetas de clase (Shared / Private) y tu calendario.
        </p>
      </div>

      <div className="space-y-4">
        {/* Nombre de la Clase */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Nombre de la Clase</Label>
          <Input
            type="text"
            placeholder="Ej. Matemáticas 10°A, Física 11°B"
            value={className}
            onChange={(e) => setClassName(e.target.value)}
            className="bg-muted/30 border-border rounded-xl"
          />
        </div>

        {/* Selector de Icono */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Icono de la Asignatura</Label>
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {ICON_PRESETS.map((item) => {
              const Icon = item.icon
              const isSelected = classIcon === item.id

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setClassIcon(item.id)}
                  className={cn(
                    "p-2.5 rounded-xl border transition-all flex items-center gap-2 text-xs font-medium cursor-pointer",
                    isSelected
                      ? "border-sky-600 bg-sky-500/10 text-sky-700 dark:text-sky-300 ring-1 ring-sky-600/30"
                      : "border-border bg-card text-muted-foreground hover:bg-muted/40"
                  )}
                  title={item.label}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="hidden sm:inline">{item.label.split(" ")[0]}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Selector de Color */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Color Identificador</Label>
          <div className="flex items-center gap-2 flex-wrap pt-1">
            {COLOR_PRESETS.map((preset) => (
              <button
                key={preset.hex}
                type="button"
                onClick={() => setClassColor(preset.hex)}
                style={{ backgroundColor: preset.hex }}
                className={cn(
                  "size-7 rounded-full flex items-center justify-center transition-transform hover:scale-110 shadow-2xs border border-black/10 cursor-pointer",
                  classColor === preset.hex && "ring-2 ring-foreground ring-offset-2 scale-110"
                )}
                title={preset.label}
              >
                {classColor === preset.hex && <Check className="size-3.5 text-white" />}
              </button>
            ))}
          </div>
        </div>

        {/* Descripción */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Descripción / Año Lectivo</Label>
          <Input
            type="text"
            placeholder="Ej. Curso lectivo 2026 - Periodo I"
            value={classDescription}
            onChange={(e) => setClassDescription(e.target.value)}
            className="bg-muted/30 border-border rounded-xl"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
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

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            onClick={handleSkip}
            disabled={isPending}
            className="h-10 text-xs text-muted-foreground hover:text-foreground"
          >
            Omitir por ahora
          </Button>

          <Button
            type="submit"
            disabled={isPending}
            className="h-10 text-xs font-medium !bg-[#19303E] !text-white rounded-xl gap-2 shadow-xs transition-all hover:opacity-90 px-5"
          >
            {isPending ? (
              "Configurando clase..."
            ) : (
              <>
                <Sparkles className="size-3.5 text-amber-400" />
                <span>Crear clase y Finalizar</span>
              </>
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
