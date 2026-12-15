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
  ArrowLeft,
  Check,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { IconPicker } from "@/components/application/icons/icon-picker"
import { DEFAULT_CLASS_ICON_ID, EMOJI_BY_ID } from "@/lib/icon-catalog/emoji-catalog"
import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"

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
  // El emoji se ajusta solo al nombre de la clase mientras la persona no elija uno.
  const [classIcon, setClassIcon] = useState(() =>
    EMOJI_BY_ID.has(formData.classIcon)
      ? formData.classIcon
      : suggestClassEmojiId(formData.className || "Matemáticas 10°A") ?? DEFAULT_CLASS_ICON_ID
  )
  const [iconManuallyChosen, setIconManuallyChosen] = useState(false)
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
            onChange={(e) => {
              setClassName(e.target.value)
              if (!iconManuallyChosen) {
                const suggested = suggestClassEmojiId(e.target.value)
                if (suggested) setClassIcon(suggested)
              }
            }}
            className="bg-muted/30 border-border rounded-xl"
          />
        </div>

        {/* Selector de Icono */}
        <div className="space-y-1.5">
          <Label className="text-xs font-semibold text-foreground">Icono de la Asignatura</Label>
          <IconPicker
            kind="class"
            value={classIcon}
            onChange={(id) => {
              setClassIcon(id)
              setIconManuallyChosen(true)
            }}
          />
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
