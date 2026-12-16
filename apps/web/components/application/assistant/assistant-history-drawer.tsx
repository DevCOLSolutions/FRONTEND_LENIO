"use client"

import { useEffect, useMemo, useState, useSyncExternalStore } from "react"
import { ArrowLeft, Check, History, MessageSquarePlus, MoreHorizontal, Pencil, Pin, PinOff, Search, Trash2, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { Input } from "@workspace/ui/components/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { sileo } from "sileo"
import { useAiConversations, useDeleteAiConversation, useRenameAiConversation } from "@/hooks/ai/use-ai-queries"
import { LabConversationStorageService, type LabConversation } from "@/lib/builderTemplate/lab-conversation-storage-service"

/** Una fila del historial: una conversación con la IA (guardada en el servidor) o una de creación de documentos (de este navegador). */
interface HistoryEntry {
  key: string
  title: string
  updatedAt: string | number
  pinned: boolean
  chatId?: string
  lab?: LabConversation
}

interface AssistantHistoryProps {
  /** Espacio del que se listan las conversaciones guardadas con la IA. */
  workspaceId?: string
  /** Conversación abierta ahora, para marcarla. */
  activeChatId?: string | null
  onOpenChat?: (conversationId: string) => void
  /** Se eliminó una conversación guardada (para limpiar el hilo si era la abierta). */
  onChatDeleted?: (conversationId: string) => void
  onNew: () => void
  onOpen: (conversation: LabConversation) => void
  /** Dentro del panel flotante: lo abre y lo cierra quien lo contiene, sin botón propio ni márgenes. */
  embedded?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const GROUP_ORDER = ["Fijadas", "Recientes"]

/** Grupo de una conversación: las fijadas arriba y todas las demás en Recientes, de la más nueva a la más antigua. */
function groupOf(conversation: Pick<HistoryEntry, "pinned">): string {
  return conversation.pinned ? "Fijadas" : "Recientes"
}

/**
 * Historial de conversaciones con el asistente. Abre acoplado a la derecha y la portada se ajusta a lo que
 * queda; al cerrarlo con la X queda un botón flotante arriba a la derecha para volver a abrirlo.
 * Debe ir dentro de un contenedor `relative` que sea una fila (flex).
 */
export function AssistantHistoryDrawer({ onNew, onOpen, workspaceId, activeChatId, onOpenChat, onChatDeleted, embedded = false, open: openProp, onOpenChange }: AssistantHistoryProps) {
  const renameChat = useRenameAiConversation(workspaceId)
  const deleteChat = useDeleteAiConversation(workspaceId)
  const labConversations = useSyncExternalStore(
    LabConversationStorageService.subscribe,
    LabConversationStorageService.getSnapshot,
    LabConversationStorageService.getServerSnapshot
  )
  const [ownOpen, setOwnOpen] = useState(true)
  const open = openProp ?? ownOpen
  const setOpen = onOpenChange ?? setOwnOpen
  // Con el panel cerrado no se pide la lista.
  const { data: chats } = useAiConversations(workspaceId, 1, 50, open)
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

  const conversations = useMemo<HistoryEntry[]>(
    () => [
      ...(chats?.items ?? []).map((c) => ({ key: `chat-${c.id}`, title: c.title, updatedAt: c.lastModifiedAtUtc, pinned: false, chatId: c.id })),
      ...labConversations.map((c) => ({ key: `lab-${c.id}`, title: c.title, updatedAt: c.updatedAt, pinned: Boolean(c.pinned), lab: c })),
    ],
    [chats, labConversations]
  )

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase()
    const byGroup = new Map<string, HistoryEntry[]>()
    const sorted = [...conversations].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    for (const c of sorted) {
      if (q && !c.title.toLowerCase().includes(q) && !c.lab?.prompt.toLowerCase().includes(q)) continue
      const key = groupOf(c)
      byGroup.set(key, [...(byGroup.get(key) ?? []), c])
    }
    return GROUP_ORDER.filter((g) => byGroup.has(g)).map((g) => ({ label: g, items: byGroup.get(g)! }))
  }, [conversations, query])

  const commitRename = (entry: HistoryEntry) => {
    const title = draft.trim()
    if (title && entry.lab) LabConversationStorageService.rename(entry.lab.id, title)
    if (title && entry.chatId) {
      renameChat.mutate({ id: entry.chatId, title }, { onError: () => sileo.error({ title: "No se pudo cambiar el nombre", description: "Inténtalo de nuevo." }) })
    }
    setRenaming(null)
  }

  const removeEntry = (entry: HistoryEntry) => {
    if (entry.lab) LabConversationStorageService.remove(entry.lab.id)
    if (entry.chatId) {
      const id = entry.chatId
      deleteChat.mutate(id, {
        onSuccess: () => onChatDeleted?.(id),
        onError: () => sileo.error({ title: "No se pudo eliminar la conversación", description: "Inténtalo de nuevo." }),
      })
    }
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
                <DropdownMenuItem disabled={labConversations.length === 0} className="text-destructive focus:text-destructive" onClick={() => setConfirmClear(true)}>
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
          {conversations.length === 0 && <p className="px-2 py-4 text-sm text-muted-foreground">Aquí aparecerán tus conversaciones con la IA de Lenio.</p>}
          {conversations.length > 0 && groups.length === 0 && <p className="px-2 py-4 text-sm text-muted-foreground">No hay conversaciones con ese texto.</p>}
          {groups.map((group) => (
            <section key={group.label}>
              <h3 className="px-2 pb-1 text-xs font-semibold text-muted-foreground">{group.label}</h3>
              {group.items.map((conversation) => {
                if (renaming === conversation.key) {
                  return (
                    <div key={conversation.key} className="flex items-center gap-1 px-1">
                      <Input
                        autoFocus
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") commitRename(conversation)
                          if (e.key === "Escape") setRenaming(null)
                        }}
                        aria-label="Nuevo nombre de la conversación"
                      />
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Guardar nombre" onClick={() => commitRename(conversation)}>
                        <Check className="size-4" />
                      </Button>
                      <Button type="button" variant="ghost" size="icon-sm" aria-label="Cancelar" onClick={() => setRenaming(null)}>
                        <X className="size-4" />
                      </Button>
                    </div>
                  )
                }
                return (
                  <div key={conversation.key} className={cn("group flex items-center rounded-lg transition-colors hover:bg-accent/60", conversation.chatId && conversation.chatId === activeChatId && "bg-accent/60")}>
                    <button
                      type="button"
                      onClick={() => {
                        // Un chat se abre sin cerrar el panel: así la portada no se reacomoda y no hay salto. Quien contiene el panel lo cierra si hace falta.
                        if (conversation.chatId) {
                          onOpenChat?.(conversation.chatId)
                          return
                        }
                        setOpen(false)
                        if (conversation.lab) onOpen(conversation.lab)
                      }}
                      className="flex h-10 min-w-0 flex-1 cursor-pointer items-center gap-2.5 rounded-lg px-2.5 text-left text-sm text-foreground/80 outline-none transition-colors group-hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className="truncate">{conversation.title}</span>
                    </button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label="Opciones de la conversación" className="mr-1 shrink-0 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100">
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {conversation.lab && (
                          <DropdownMenuItem onClick={() => LabConversationStorageService.togglePin(conversation.lab!.id)}>
                            {conversation.pinned ? <PinOff className="size-4" /> : <Pin className="size-4" />}
                            {conversation.pinned ? "Quitar de fijadas" : "Fijar"}
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => {
                            setDraft(conversation.title)
                            setRenaming(conversation.key)
                          }}
                        >
                          <Pencil className="size-4" />
                          Renombrar
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-destructive focus:text-destructive" onClick={() => removeEntry(conversation)}>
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
        description="Se borrarán las conversaciones de creación de documentos de este navegador. Los documentos y tus conversaciones con la IA no se eliminan."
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
