import React from "react"
import { cn } from "@workspace/ui/lib/utils"

/** Encabezado de cada paso. */
export function StepHeader({ title, description }: { title: string; description?: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
    </div>
  )
}

/** Cuerpo del paso, con scroll propio para que los botones siempre queden a la vista. */
export function StepBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("-m-1 min-h-0 flex-1 space-y-6 overflow-x-hidden overflow-y-auto p-1", className)}>{children}</div>
}

/** Botones de continuar y volver, al pie del paso. */
export function StepFooter({ children }: { children: React.ReactNode }) {
  return <div className="flex shrink-0 items-center justify-between gap-2 pt-6">{children}</div>
}
