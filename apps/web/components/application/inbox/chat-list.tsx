"use client"

import React from "react"
import { Conversation, ConversationCategory } from "./types"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { Badge } from "@workspace/ui/components/badge"
import { Input } from "@workspace/ui/components/input"
import { Search, Pin, Filter } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface ChatListProps {
  conversations: Conversation[]
  activeConversationId: string
  onSelectConversation: (id: string) => void
  searchQuery: string
  onSearchChange: (query: string) => void
  activeCategory: ConversationCategory
  onCategoryChange: (category: ConversationCategory) => void
}

export const ChatList: React.FC<ChatListProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  searchQuery,
  onSearchChange,
  activeCategory,
  onCategoryChange,
}) => {
  const filteredConversations = conversations.filter((conv) => {
    const matchesSearch =
      conv.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.lastMessageText.toLowerCase().includes(searchQuery.toLowerCase())

    if (!matchesSearch) return false

    if (activeCategory === "unread") return conv.unreadCount > 0
    if (activeCategory === "students") return conv.category === "students"
    if (activeCategory === "teachers") return conv.category === "teachers"

    return true
  })

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  return (
    <div className="w-80 md:w-88 border-r border-border bg-white flex flex-col h-full shrink-0">
      {/* Header */}
      <div className="p-4 border-b border-border space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight text-foreground">Mensajes</h2>
            <Badge variant="secondary" className="px-2 py-0.5 text-xs font-normal">
              {conversations.length}
            </Badge>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar por nombre o mensaje..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9 bg-slate-50/80 border-slate-200 focus-visible:bg-white transition-colors"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
          <button
            onClick={() => onCategoryChange("all")}
            className={cn(
              "px-2.5 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
              activeCategory === "all"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            Todos
          </button>
          <button
            onClick={() => onCategoryChange("unread")}
            className={cn(
              "px-2.5 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
              activeCategory === "unread"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            Sin leer
          </button>
          <button
            onClick={() => onCategoryChange("students")}
            className={cn(
              "px-2.5 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
              activeCategory === "students"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            Estudiantes
          </button>
          <button
            onClick={() => onCategoryChange("teachers")}
            className={cn(
              "px-2.5 py-1 text-xs rounded-full font-medium transition-colors whitespace-nowrap",
              activeCategory === "teachers"
                ? "bg-slate-900 text-white"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            )}
          >
            Docentes
          </button>
        </div>
      </div>

      {/* Conversations List */}
      <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
        {filteredConversations.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground space-y-2">
            <Filter className="h-8 w-8 mx-auto text-slate-300 stroke-1" />
            <p className="text-sm font-medium">No se encontraron chats</p>
            <p className="text-xs text-slate-400">Intenta cambiar el término de búsqueda o filtro</p>
          </div>
        ) : (
          filteredConversations.map((conv) => {
            const isActive = conv.id === activeConversationId
            return (
              <div
                key={conv.id}
                onClick={() => onSelectConversation(conv.id)}
                className={cn(
                  "p-3.5 flex items-start gap-3 cursor-pointer transition-all hover:bg-slate-50 group relative border-l-2",
                  isActive
                    ? "bg-slate-100/70 border-l-slate-900"
                    : "border-l-transparent hover:border-l-slate-300"
                )}
              >
                {/* Avatar with status indicator */}
                <div className="relative shrink-0">
                  <Avatar className="h-10 w-10 border border-slate-200">
                    <AvatarImage src={conv.user.avatar} alt={conv.user.name} />
                    <AvatarFallback className="text-xs bg-slate-100 text-slate-700 font-medium">
                      {getInitials(conv.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  {conv.user.isOnline && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={cn("text-sm font-medium truncate", isActive ? "text-slate-900 font-semibold" : "text-slate-800")}>
                        {conv.user.name}
                      </span>
                      {conv.pinned && <Pin className="h-3 w-3 text-slate-400 rotate-45 shrink-0" />}
                    </div>
                    <span className="text-[11px] text-slate-400 shrink-0 font-normal">
                      {conv.lastMessageTime}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-1">
                    <p className={cn("text-xs truncate leading-relaxed", conv.unreadCount > 0 ? "font-medium text-slate-900" : "text-slate-500")}>
                      {conv.lastMessageText}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="shrink-0 h-4 min-w-4 px-1 rounded-full bg-slate-900 text-white text-[10px] font-semibold flex items-center justify-center">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>

                  <div className="mt-1 flex items-center gap-1">
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-500 font-medium">
                      {conv.user.departmentOrGrade}
                    </span>
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
