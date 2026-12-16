"use client"

import Link from "next/link"
import { CheckCircle2, ChevronRight, Circle, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceGuideStore } from "@/store/workspace-guide-store"

/** El cuadro del asistente está en esta misma pantalla: se lleva el foco allí. */
function focusComposer() {
  const field = document.querySelector<HTMLElement>("main textarea, [contenteditable=true]")
  field?.scrollIntoView({ behavior: "smooth", block: "center" })
  field?.focus()
}

interface Props {
  nanoId: string
  hasClasses: boolean
}

/**
 * "Tu espacio está tomando forma": los ítems de perfil y clases salen de datos reales;
 * los de configuración, IA y recursos son provisionales (navegador) hasta que el backend los calcule.
 */
export function WorkspaceProgressCard({ nanoId, hasClasses }: Props) {
  const user = useAuthStore((s) => s.user)
  const guide = useWorkspaceGuideStore((s) => s.byWorkspace[nanoId])
  const setDismissed = useWorkspaceGuideStore((s) => s.setDismissed)

  const items = [
    { key: "profile", label: "Completar mi perfil", done: Boolean(user?.isOnboarded) },
    { key: "workspaceSetup", label: "Configurar mi espacio", done: Boolean(guide?.setupDone), href: `/w/${nanoId}/settings` },
    { key: "firstClass", label: "Crear mi primera clase", done: hasClasses, href: `/w/${nanoId}/classes` },
    { key: "exploreAi", label: "Explorar IA de Lenio", done: Boolean(guide?.aiExplored), onClick: focusComposer },
    { key: "firstResource", label: "Agregar mi primer recurso", done: Boolean(guide?.resourceAdded), href: `/w/${nanoId}/repository` },
  ]
  const completed = items.filter((i) => i.done).length

  // Cuando todo está hecho, la tarjeta ya no hace falta.
  if (completed === items.length) return null

  if (guide?.dismissed) {
    return (
      <Button variant="ghost" size="sm" className="self-center text-muted-foreground" onClick={() => setDismissed(nanoId, false)}>
        Tu espacio está tomando forma · {completed} de {items.length}
      </Button>
    )
  }

  return (
    <section className="rounded-lg border border-border bg-card p-4 shadow-xs" aria-label="Progreso de tu espacio">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-sm font-medium text-foreground">
            Tu espacio está tomando forma · {completed} de {items.length}
          </h2>
          <p className="text-xs text-muted-foreground">Puedes completar estos pasos cuando quieras. Tu espacio está listo para comenzar.</p>
        </div>
        <Button variant="ghost" size="icon-sm" onClick={() => setDismissed(nanoId, true)} className="-mt-1 -mr-1 text-muted-foreground">
          <X className="size-4" />
          <span className="sr-only">Ocultar</span>
        </Button>
      </div>
      <ul className="mt-3 grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {items.map((item) => {
          const Icon = item.done ? CheckCircle2 : Circle
          const content = (
            <>
              <Icon className={cn("size-4 shrink-0", item.done ? "text-primary" : "text-muted-foreground/50")} />
              <span className={cn("text-sm", item.done ? "text-muted-foreground line-through" : "text-foreground")}>{item.label}</span>
            </>
          )
          return (
            <li key={item.key}>
              {item.href && !item.done ? (
                <Link href={item.href} className="group flex items-center gap-2 rounded-md hover:underline">
                  {content}
                  <ChevronRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ) : item.onClick && !item.done ? (
                <button type="button" onClick={item.onClick} className="group flex cursor-pointer items-center gap-2 rounded-md hover:underline">
                  {content}
                  <ChevronRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </button>
              ) : (
                <div className="flex items-center gap-2">{content}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
