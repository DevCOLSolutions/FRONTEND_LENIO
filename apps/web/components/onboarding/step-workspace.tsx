"use client"

import React, { useState } from "react"
import { useOnboardingStore } from "@/store/onboarding-store"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import Image from "next/image"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { StepBody, StepFooter, StepHeader } from "./step-layout"
import { CreateWorkspaceModal } from "@/components/application/workspace/create-workspace-modal"

/** El espacio personal ya existe desde el perfil. Aquí se confirma y, si quiere, se crea una institución (con prueba). */
export const StepWorkspace: React.FC = () => {
  const { nextStep, prevStep } = useOnboardingStore()
  const [institutionOpen, setInstitutionOpen] = useState(false)

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <StepBody>
      <StepHeader title="Tu espacio de trabajo" description="Empieza por el tuyo. Más adelante puedes sumar el de tu institución." />

      <div className="space-y-3">
        <div className="flex items-center gap-3 rounded-lg border border-primary bg-primary/5 p-4">
          <Image src="/iconos-lenio/wpersonal.png" alt="" width={128} height={128} className="size-32 object-contain mix-blend-multiply dark:mix-blend-normal" />
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-medium text-foreground">Mi espacio personal</h2>
              <Badge variant="secondary">Listo</Badge>
            </div>
            <p className="text-sm text-muted-foreground">Un espacio propio para organizar tu trabajo: clases, recursos y formatos.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border p-4">
          <Image src="/iconos-lenio/winstitucional.png" alt="" width={128} height={128} className="size-32 object-contain mix-blend-multiply dark:mix-blend-normal" />
          <div className="min-w-0 flex-1 space-y-3">
            <div className="space-y-1">
              <h2 className="text-sm font-medium text-foreground">Mi institución</h2>
              <p className="text-sm text-muted-foreground">
                Crea el espacio de tu colegio con 15 días de prueba. Serás su propietario y tus colegas entran con el enlace de invitación que generes.
              </p>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={() => setInstitutionOpen(true)}>
              Crear mi institución
            </Button>
          </div>
        </div>
      </div>
      </StepBody>

      <StepFooter>
        <Button type="button" variant="outline" onClick={prevStep} className="gap-1.5">
          <ArrowLeft className="size-4" />
          Atrás
        </Button>
        <Button type="button" onClick={nextStep} className="gap-2">
          Continuar con mi espacio
          <ArrowRight className="size-4" />
        </Button>
      </StepFooter>

      <CreateWorkspaceModal open={institutionOpen} onOpenChange={setInstitutionOpen} initialType="Institutional" />
    </div>
  )
}
