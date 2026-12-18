"use client"

import React from "react"
import Image from "next/image"
import Link from "next/link"
import { useOnboardingStore } from "@/store/onboarding-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useAuthStore } from "@/store/auth-store"

export const StepFirstExperience: React.FC = () => {
  const { formData } = useOnboardingStore()
  const activeWorkspace = useWorkspaceStore((s) => s.active)
  const user = useAuthStore((s) => s.user)

  const nanoId =
    formData.joinedWorkspaceNanoId ||
    user?.primaryWorkspaceId ||
    activeWorkspace?.nanoId ||
    activeWorkspace?.publicId ||
    formData.createdWorkspaceNanoId ||
    formData.createdWorkspacePublicId

  const base = `/w/${nanoId}`
  const actions = [
    { title: "Explorar IA de Lenio", description: "Prepara una actividad para tus estudiantes.", image: "/iconos-lenio/lenioIa.png", href: base },
    { title: "Organizar mis clases", description: "Crea tu primera clase.", image: "/iconos-lenio/noclass-recortada.png", href: `${base}/classes` },
    { title: "Explorar el repositorio", description: "Organiza tus recursos.", image: "/iconos-lenio/subirArchivo.png", href: `${base}/repository` },
    { title: "Crear un formato", description: "Construye tu primer instrumento.", image: "/iconos-lenio/formato.png", href: `${base}/lab` },
  ]

  return (
    <div className="mx-auto flex min-h-0 w-full max-w-xl flex-1 flex-col justify-center gap-6 overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="space-y-1.5 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">¿Por dónde quieres empezar?</h1>
        <p className="text-sm text-muted-foreground">Tu espacio está listo. Elige una acción; las demás te esperan cuando quieras.</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {actions.map((a) => (
          <Link
            key={a.title}
            href={a.href}
            className="group flex flex-col items-center gap-2 rounded-lg border border-border bg-card p-3 text-center transition-colors outline-none hover:border-primary/40 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Image src={a.image} alt="" width={80} height={80} className="size-20 object-contain mix-blend-multiply dark:mix-blend-normal" />
            <span className="space-y-0.5">
              <span className="block text-sm font-medium text-foreground">{a.title}</span>
              <span className="block text-xs text-muted-foreground">{a.description}</span>
            </span>
          </Link>
        ))}
      </div>

      <p className="text-center text-sm">
        <Link href={base} className="text-primary underline-offset-4 hover:underline">
          Ir directo a mi espacio
        </Link>
      </p>
    </div>
  )
}
