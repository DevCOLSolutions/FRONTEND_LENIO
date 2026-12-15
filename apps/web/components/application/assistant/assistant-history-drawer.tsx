"use client"

import { useMemo, useState, useSyncExternalStore } from "react"
import { Check, Ellipsis, MessageSquarePlus, MoreHorizontal, PanelLeftOpen, Pencil, Pin, PinOff, Search, SlidersHorizontal, Trash2, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { ContextPanel, ContextPanelGroup } from "@workspace/ui/components/context-panel"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { cn } from "@workspace/ui/lib/utils"
import { LabConversationStorageService, type LabConversation } from "@/lib/builderTemplate/lab-conversation-storage-service"
import { DEFAULT_LAB_PLAN, LENIO_PLANS_URL, type LabPlan } from "@/lib/builderTemplate/lab-credits"
import { DEFAULT_TEMPLATE_KIND, templateKindOf } from "@/lib/builderTemplate/template-kind"

interface LabHistoryPanelProps {
  /** Momento actual (se conoce solo en el navegador); sin él no se agrupa por fecha. */
  now: Date | null
  onNew: () => void
  onOpen: (conversation: LabConversation) => void
}

const DAY_MS = 86_400_000

/** Grupo de fecha de una conversación: Fijadas, Hoy, Ayer, Últimos 7 días o Anteriores. */
function groupOf(conversation: LabConversation, now: Date | null): string {
  if (conversation.pinned) return "Fijadas"
  if (!now) return "Recientes"
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const time = new Date(conversation.updatedAt).getTime()
  if (time >= startOfToday) return "Hoy"
  if (time >= startOfToday - DAY_MS) return "Ayer"
  if (time >= startOfToday - 6 * DAY_MS) return "Últimos 7 días"
  return "Anteriores"
}

const GROUP_ORDER = ["Fijadas", "Recientes", "Hoy", "Ayer", "Últimos 7 días", "Anteriores"]

/** Chats recientes con el asistente de Lenio Lab y los créditos del plan, con el mismo panel lateral del resto de la app. */
export function LabHistoryPanel({ now, onNew, onOpen }: LabHistoryPanelProps) {
  const conversations = useSyncExternalStore(
    LabConversationStorageService.subscribe,
    LabConversationStorageService.getSnapshot,
    LabConversationStorageService.getServerSnapshot
  )
  const [open, setOpen] = useState(true)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [renaming, setRenaming] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [confirmClear, setConfirmClear] = useState(false)

  const groups = useMemo(() => {
    const byGroup = new Map<string, LabConversation[]>()
    for (const c of conversations) {
      const key = groupOf(c, now)
      byGroup.set(key, [...(byGroup.get(key) ?? []), c])
    }
    return GROUP_ORDER.filter((g) => byGroup.has(g)).map((g) => ({ label: g, items: byGroup.get(g)! }))
  }, [conversations, now])

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return conversations.filter((c) => !q || c.title.toLowerCase().includes(q) || c.prompt.toLowerCase().includes(q))
  }, [conversations, query])

  const commitRename = (id: string) => {
    const title = draft.trim()
    if (title) LabConversationStorageService.rename(id, title)
    setRenaming(null)
  }

  // Con el panel cerrado se reserva su ancho con el botón para abrirlo: así el contenido no se mueve.
  if (!open) {
    return (
      <div className="hidden h-[calc(100svh-3.5rem)] w-80 shrink-0 self-start p-3 lg:block">
        <Button type="button" variant="outline" size="icon-sm" onClick={() => setOpen(true)} aria-label="Mostrar panel" title="Mostrar panel" className="bg-background text-muted-foreground shadow-xs">
          <PanelLeftOpen className="size-4" />
        </Button>
      </div>
    )
  }

  return (
    <>
      <ContextPanel
        title="Lenio Lab"
        onClose={() => setOpen(false)}
        className="sticky top-0 h-[calc(100svh-3.5rem)] self-start"
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Personalizar panel" title="Personalizar panel" className="text-muted-foreground">
                <Ellipsis className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="bottom">
              {/* Las opciones de personalización se definen después. */}
              <DropdownMenuItem disabled>
                <SlidersHorizontal className="size-4" />
                Personalizar panel
              </DropdownMenuItem>
              <DropdownMenuItem disabled={conversations.length === 0} className="text-destructive focus:text-destructive" onClick={() => setConfirmClear(true)}>
                <Trash2 className="size-4" />
                Borrar recientes
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
        subheader={
          <div className="flex flex-col gap-1">
            <Button type="button" variant="outline" className="w-full justify-start bg-card" onClick={onNew}>
              <MessageSquarePlus className="size-4" />
              Nuevo chat
            </Button>
            <Button type="button" variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => setSearchOpen(true)}>
              <Search className="size-4" />
              Buscar chats
            </Button>
          </div>
        }
        flushFooter
        footer={<CreditsCard plan={DEFAULT_LAB_PLAN} />}
      >
        {conversations.length === 0 && (
          <p className="px-2 py-4 text-sm text-muted-foreground">Aquí aparecerán tus chats con el asistente.</p>
        )}
                {groups.length > 0 && <p className="px-2 pt-1 text-xs font-semibold text-foreground">Recientes</p>}
        {groups.map((group) => (
          <ContextPanelGroup key={group.label} label={group.label} className="mt-2">
            {group.items.map((conversation) => {
              const kind = templateKindOf(conversation.kind ?? DEFAULT_TEMPLATE_KIND)
              if (renaming === conversation.id) {
                return (
                  <div key={conversation.id} className="flex items-center gap-1">
                    <Input
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(conversation.id)
                        if (e.key === "Escape") setRenaming(null)
                      }}
                      aria-label="Nuevo nombre de la conversación"
                    />
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Guardar nombre" onClick={() => commitRename(conversation.id)}>
                      <Check className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Cancelar" onClick={() => setRenaming(null)}>
                      <X className="size-4" />
                    </Button>
                  </div>
                )
              }
              return (
                <div key={conversation.id} className="group flex items-center rounded-lg transition-colors hover:bg-accent/60">
                  <button
                    type="button"
                    onClick={() => onOpen(conversation)}
                    className="flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-muted-foreground outline-none transition-colors group-hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <kind.icon className={cn("size-4 shrink-0", conversation.kind ? kind.accent.text : "")} aria-hidden="true" />
                    <span className="truncate">{conversation.title}</span>
                  </button>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Opciones de la conversación" className="mr-1 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100">
                        <MoreHorizontal className="size-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => LabConversationStorageService.togglePin(conversation.id)}>
                        {conversation.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                        {conversation.pinned ? "Quitar de fijadas" : "Fijar"}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => {
                          setDraft(conversation.title)
                          setRenaming(conversation.id)
                        }}
                      >
                        <Pencil className="size-4" />
                        Renombrar
                      </DropdownMenuItem>
                      <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => LabConversationStorageService.remove(conversation.id)}>
                        <Trash2 className="size-4" />
                        Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              )
            })}
          </ContextPanelGroup>
        ))}
      </ContextPanel>

      <Dialog
        open={searchOpen}
        onOpenChange={(next) => {
          setSearchOpen(next)
          if (!next) setQuery("")
        }}
      >
        {/* Alto fijo: el diálogo no cambia de tamaño según los resultados. */}
        <DialogContent className="flex h-[min(24rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-col gap-3 sm:max-w-md">
          <DialogTitle className="text-base font-semibold text-foreground">Buscar chats</DialogTitle>
          <DialogDescription className="sr-only">Busca entre tus chats recientes con el asistente.</DialogDescription>
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Escribe para buscar" className="pl-9" aria-label="Buscar chats" />
          </div>
          <ul className="flex-1 space-y-1 overflow-y-auto">
            {results.length === 0 && <li className="px-2 py-4 text-sm text-muted-foreground">{conversations.length === 0 ? "Aún no tienes chats." : "No hay chats con ese texto."}</li>}
            {results.map((conversation) => {
              const kind = templateKindOf(conversation.kind ?? DEFAULT_TEMPLATE_KIND)
              return (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchOpen(false)
                      setQuery("")
                      onOpen(conversation)
                    }}
                    className="flex h-9 w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-foreground/80 transition-colors hover:bg-accent/60 hover:text-foreground"
                  >
                    <kind.icon className={cn("size-4 shrink-0", conversation.kind ? kind.accent.text : "text-muted-foreground")} aria-hidden="true" />
                    <span className="truncate">{conversation.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </DialogContent>
      </Dialog>

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Borrar recientes"
        description="Se borrarán todos los chats recientes. Los documentos creados no se eliminan."
        confirmLabel="Borrar recientes"
        variant="destructive"
        onConfirm={() => {
          LabConversationStorageService.clear()
          setConfirmClear(false)
        }}
      />
    </>
  )
}

/** Información del plan: créditos de IA que incluye al mes y acceso a los planes. */
function CreditsCard({ plan }: { plan: LabPlan }) {
  return (
    <div className="space-y-3">
      <div className="space-y-0.5">
        <p className="text-sm font-medium text-foreground">{plan.name}</p>
        <p className="text-sm text-muted-foreground">
          {plan.monthlyCredits} créditos de IA al mes
        </p>
      </div>
      <Button asChild variant="outline" className="w-full">
        <a href={LENIO_PLANS_URL} target="_blank" rel="noopener noreferrer">
          Ver planes
        </a>
      </Button>
    </div>
  )
}
