"use client"

import { useSyncExternalStore } from "react"
import { Lightbulb, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useWorkspaceGuideStore, type HintKey } from "@/store/workspace-guide-store"

const noop = () => () => {}

interface Props {
  hint: HintKey
  title: string
  children: React.ReactNode
}

/** Ayuda de primera vez: se muestra una sola vez por persona y no vuelve a aparecer. */
export function FirstTimeHint({ hint, title, children }: Props) {
  // Solo en el navegador: el estado guardado no existe en el servidor.
  const mounted = useSyncExternalStore(noop, () => true, () => false)
  const seen = useWorkspaceGuideStore((s) => s.hintsSeen.includes(hint))
  const markSeen = useWorkspaceGuideStore((s) => s.markHintSeen)

  if (!mounted || seen) return null

  return (
    <div role="note" className="flex items-start gap-3 rounded-lg border border-border bg-primary/5 p-3">
      <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <div className="text-sm text-muted-foreground">{children}</div>
      </div>
      <Button variant="ghost" size="sm" onClick={() => markSeen(hint)}>
        Entendido
      </Button>
      <Button variant="ghost" size="icon-sm" onClick={() => markSeen(hint)} className="-mr-1 text-muted-foreground">
        <X className="size-4" />
        <span className="sr-only">Cerrar</span>
      </Button>
    </div>
  )
}
