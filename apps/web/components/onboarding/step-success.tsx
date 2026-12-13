"use client"

import React, { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAuthStore } from "@/store/auth-store"
import { Button } from "@workspace/ui/components/button"
import {
  CheckCircle2,
  UserCheck,
  BookOpen,
  FolderOpen,
  Sparkles,
  ArrowRight,
} from "lucide-react"
import confetti from "canvas-confetti"

export const StepSuccess: React.FC = () => {
  const router = useRouter()
  const { formData } = useOnboardingStore()
  const activeWorkspace = useWorkspaceStore((s) => s.active)
  const user = useAuthStore((s) => s.user)

  const nanoId =
    user?.primaryWorkspaceId ||
    activeWorkspace?.nanoId ||
    activeWorkspace?.publicId ||
    formData.createdWorkspaceNanoId ||
    formData.createdWorkspacePublicId ||
    "DUTlRVSkJX3QNYZZqWi4C"

  useEffect(() => {
    // Disparar confeti de celebración
    const count = 200
    const defaults = { origin: { y: 0.7 } }

    function fire(particleRatio: number, opts: confetti.Options) {
      confetti({
        ...defaults,
        ...opts,
        particleCount: Math.floor(count * particleRatio),
      })
    }

    fire(0.25, {
      spread: 26,
      startVelocity: 55,
    })
    fire(0.2, {
      spread: 60,
    })
    fire(0.35, {
      spread: 100,
      decay: 0.91,
      scalar: 0.8,
    })
    fire(0.1, {
      spread: 120,
      startVelocity: 25,
      decay: 0.92,
      scalar: 1.2,
    })
    fire(0.1, {
      spread: 120,
      startVelocity: 45,
    })
  }, [])

  const handleGoToWorkspace = () => {
    router.push(`/w/${nanoId}`)
  }

  const teacherName =
    formData.firstName && formData.lastName
      ? `${formData.firstName} ${formData.lastName}`
      : user?.name || "Docente"

  return (
    <div className="space-y-8 max-w-md mx-auto text-center py-4">
      {/* Icono de Éxito */}
      <div className="relative inline-block">
        <div className="size-20 rounded-3xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-emerald-500/20 ring-8 ring-emerald-500/10">
          <CheckCircle2 className="size-10" />
        </div>
        <div className="absolute -bottom-1 -right-1 size-7 rounded-full bg-amber-400 text-amber-950 flex items-center justify-center shadow-xs">
          <Sparkles className="size-4" />
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-2xl font-extrabold text-foreground tracking-tight">
          ¡Tu entorno de trabajo está listo!
        </h1>
        <p className="text-xs text-muted-foreground leading-relaxed max-w-sm mx-auto">
          Hemos activado tu perfil docente, integrado las políticas curriculares y preparado tu repositorio.
        </p>
      </div>

      {/* Resumen de Recursos Configurados */}
      <div className="p-4 rounded-2xl border border-border bg-card/60 space-y-3 text-left">
        <div className="flex items-center gap-3 text-xs">
          <div className="size-8 rounded-xl bg-sky-100 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
            <UserCheck className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground truncate">{teacherName}</p>
            <p className="text-[11px] text-muted-foreground">Perfil docente completado</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="size-8 rounded-xl bg-emerald-100 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
            <BookOpen className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">
              {formData.selectedAreaCodes.length} Áreas Curriculares Oficiales
            </p>
            <p className="text-[11px] text-muted-foreground">
              Estándares y DBA integrados en tu repositorio
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <div className="size-8 rounded-xl bg-purple-100 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 flex items-center justify-center shrink-0">
            <FolderOpen className="size-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-foreground">
              {formData.skipClass ? "Repositorio General" : formData.className}
            </p>
            <p className="text-[11px] text-muted-foreground">
              Carpetas estructuradas y calendario activo
            </p>
          </div>
        </div>
      </div>

      <Button
        onClick={handleGoToWorkspace}
        className="w-full h-11 text-xs font-semibold !bg-[#19303E] !text-white rounded-xl gap-2 shadow-md hover:shadow-lg transition-all"
      >
        <span>Ir a mi Espacio de Trabajo</span>
        <ArrowRight className="size-4" />
      </Button>
    </div>
  )
}
