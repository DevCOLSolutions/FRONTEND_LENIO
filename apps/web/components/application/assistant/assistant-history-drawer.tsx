"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import { ArrowLeft, Check, History, MessageSquarePlus, MoreHorizontal, Pencil, Pin, PinOff, Search, Trash2, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { LabConversationStorageService, type LabConversation } from "@/lib/builderTemplate/lab-conversation-storage-service"
import { DEFAULT_TEMPLATE_KIND, templateKindOf } from "@/lib/builderTemplate/template-kind"

interface AssistantHistoryProps {
  /** Momento actual (se conoce solo en el navegador); sin él no se agrupa por fecha. */
  now: Date | null
  onNew: () => void
  onOpen: (conversation: LabConversation) => void
  /** Dentro del panel flotante: lo abre y lo cierra quien lo contiene, sin botón propio ni márgenes. */
  embedded?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const DAY_MS = 86_400_000
const GROUP_ORDER = ["Fijadas", "Recientes", "Hoy", "Ayer", "Últimos 7 días", "Anteriores"]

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

/**
 * Historial de conversaciones con el asistente. Abre acoplado a la derecha y la portada se ajusta a lo que
 * queda; al cerrarlo con la X queda un botón flotante arriba a la derecha para volver a abrirlo.
 * Debe ir dentro de un contenedor `relative` que sea una fila (flex).
 */
export function AssistantHistoryDrawer({ now, onNew, onOpen, embedded = false, open: openProp, onOpenChange }: AssistantHistoryProps) {
  const conversations = useSyncExternalStore(
    LabConversationStorageService.subscribe,
    LabConversationStorageService.getSnapshot,
    LabConversationStorageService.getServerSnapshot
  )
  const [ownOpen, setOwnOpen] = useState(true)
  const open = openProp ?? ownOpen
  const setOpen = onOpenChange ?? setOwnOpen
  const [query, setQuery] = useState("")
  const [renaming, setRenaming] = useState<string | null>(null)
  const [draft, setDraft] = useState("")
  const [confirmClear, setConfirmClear] = useState(false)

  // En pantallas angostas no cabe junto al contenido: empieza cerrado y, si se abre, flota encima.
  useEffect(() => {
    if (embedded) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- el ancho de pantalla solo se conoce en el navegador
    if (!window.matchMedia("(min-width: 1024px)").matches) setOwnOpen(false)
  }, [embedded])

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const byGroup = new Map<string, LabConversation[]>()
    for (const c of conversations) {
      if (q && !c.title.toLowerCase().includes(q) && !c.prompt.toLowerCase().includes(q)) continue
      const key = groupOf(c, now)
      byGroup.set(key, [...(byGroup.get(key) ?? []), c])
    }
    return GROUP_ORDER.filter((g) => byGroup.has(g)).map((g) => ({ label: g, items: byGroup.get(g)! }))
  }, [conversations, now, query])

  const commitRename = (id: string) => {
    const title = draft.trim()
    if (title) LabConversationStorageService.rename(id, title)
    setRenaming(null)
  }

  return (
    <>
      {!open && !embedded && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Button type="button" variant="outline" size="icon" onClick={() => setOpen(true)} aria-label="Conversaciones" className="absolute top-3 right-3 z-10 bg-background text-muted-foreground shadow-xs">
              <History className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">Conversaciones</TooltipContent>
        </Tooltip>
      )}

      {open && (
      <aside
        aria-label="Conversaciones"
        className={cn(
          "flex flex-col bg-card",
          embedded
            ? "h-full min-h-0 w-full flex-1"
            : "absolute top-3 right-3 bottom-3 z-30 w-80 max-w-[calc(100%-1.5rem)] rounded-lg border border-border shadow-lg lg:static lg:m-3 lg:shrink-0 lg:shadow-xs"
        )}
      >
        <div className="flex items-center justify-between gap-2 px-4 pt-4">
          <div className="flex min-w-0 items-center gap-1.5">
            {embedded && (
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Volver al chat" className="-ml-1.5 text-muted-foreground">
                <ArrowLeft className="size-4" />
              </Button>
            )}
            <h2 className="text-base font-semibold text-foreground">Conversaciones</h2>
          </div>
          <div className="flex items-center gap-1">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon-sm" aria-label="Más opciones" className="text-muted-foreground">
                  <MoreHorizontal className="size-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem disabled={conversations.length === 0} className="text-destructive focus:text-destructive" onClick={() => setConfirmClear(true)}>
                  <Trash2 className="size-4" />
                  Borrar recientes
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
            {!embedded && (
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => setOpen(false)} aria-label="Cerrar conversaciones" className="text-muted-foreground">
                <X className="size-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="relative px-4 pt-3">
          <Search className="pointer-events-none absolute top-1/2 left-7 mt-1.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar" className="pl-9" aria-label="Buscar conversaciones" />
        </div>

        <div className="mt-2 flex-1 space-y-2 overflow-y-auto px-2 py-2">
          {conversations.length === 0 && <p className="px-2 py-4 text-sm text-muted-foreground">Aquí aparecerán tus conversaciones con el asistente.</p>}
          {conversations.length > 0 && groups.length === 0 && <p className="px-2 py-4 text-sm text-muted-foreground">No hay conversaciones con ese texto.</p>}
          {groups.map((group) => (
            <section key={group.label}>
              <h3 className="px-2 pb-1 text-xs font-semibold text-muted-foreground">{group.label}</h3>
              {group.items.map((conversation) => {
                const kind = templateKindOf(conversation.kind ?? DEFAULT_TEMPLATE_KIND)
                if (renaming === conversation.id) {
                  return (
                    <div key={conversation.id} className="flex items-center gap-1 px-1">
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
                      onClick={() => {
                        setOpen(false)
                        onOpen(conversation)
                      }}
                      className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-foreground/80 outline-none transition-colors group-hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <kind.icon className={cn("size-4 shrink-0", conversation.kind ? kind.accent.text : "text-muted-foreground")} aria-hidden="true" />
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
            </section>
          ))}
        </div>

        <div className="border-t border-border p-3">
          <Button
            type="button"
            className="w-full"
            onClick={() => {
              setOpen(false)
              onNew()
            }}
          >
            <MessageSquarePlus className="size-4" />
            Nuevo chat
          </Button>
        </div>
      </aside>
      )}

      <ConfirmDialog
        open={confirmClear}
        onOpenChange={setConfirmClear}
        title="Borrar recientes"
        description="Se borrarán todas las conversaciones. Los documentos creados no se eliminan."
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
