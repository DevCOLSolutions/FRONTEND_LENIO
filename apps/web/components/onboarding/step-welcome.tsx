"use client"

import React from "react"
import Image from "next/image"
import { useOnboardingStore } from "@/store/onboarding-store"
import { Button } from "@workspace/ui/components/button"
import { ArrowRight } from "lucide-react"

export const StepWelcome: React.FC = () => {
  const nextStep = useOnboardingStore((s) => s.nextStep)

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 px-6 text-center">
      <Image src="/LogoLenioSVG.svg" alt="" width={88} height={88} priority />
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">Te damos la bienvenida a Lenio.</h1>
        <p className="text-sm text-muted-foreground">Tu espacio para organizar, crear y acompañar tus procesos educativos.</p>
      </div>
      <Button size="lg" onClick={nextStep} className="gap-2">
        Comenzar
        <ArrowRight className="size-4" />
      </Button>
    </div>
  )
}
