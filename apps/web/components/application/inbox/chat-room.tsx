"use client"

import React, { useState, useRef, useEffect } from "react"
import { Conversation, Message } from "./types"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import {
  Send,
  Paperclip,
  Smile,
  Check,
  CheckCheck,
  FileText,
  PanelRightOpen,
  PanelRightClose,
  Search,
} from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"

interface ChatRoomProps {
  conversation: Conversation
  messages: Message[]
  onSendMessage: (text: string) => void
  isProfileOpen: boolean
  onToggleProfile: () => void
}

export const ChatRoom: React.FC<ChatRoomProps> = ({
  conversation,
  messages,
  onSendMessage,
  isProfileOpen,
  onToggleProfile,
}) => {
  const [inputText, setInputText] = useState("")
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault()
    if (!inputText.trim()) return
    onSendMessage(inputText)
    setInputText("")
  }

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .slice(0, 2)
      .join("")
      .toUpperCase()
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50/50 min-w-0 relative">
      {/* Top Header */}
      <div className="h-16 px-4 bg-white border-b border-border flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative shrink-0">
            <Avatar className="h-10 w-10 border border-slate-200">
              <AvatarImage src={conversation.user.avatar} alt={conversation.user.name} />
              <AvatarFallback className="text-xs bg-slate-100 font-medium text-slate-700">
                {getInitials(conversation.user.name)}
              </AvatarFallback>
            </Avatar>
            {conversation.user.isOnline && (
              <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            )}
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-slate-900 truncate leading-tight">
              {conversation.user.name}
            </h3>
            <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
              <span className="truncate">{conversation.user.role} &bull; {conversation.user.departmentOrGrade}</span>
              {conversation.user.isOnline ? (
                <span className="inline-flex items-center gap-1 text-emerald-600 font-medium text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> En línea
                </span>
              ) : (
                <span className="text-[11px] text-slate-400">{conversation.user.lastSeen || "Desconectado"}</span>
              )}
            </div>
          </div>
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-1 shrink-0">
          <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-slate-900" title="Buscar en el chat">
            <Search className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggleProfile}
            className={cn(
              "h-8 w-8 transition-colors",
              isProfileOpen ? "bg-slate-100 text-slate-900" : "text-slate-500 hover:text-slate-900"
            )}
            title={isProfileOpen ? "Ocultar perfil del usuario" : "Ver perfil del usuario"}
          >
            {isProfileOpen ? <PanelRightClose className="h-4 w-4" /> : <PanelRightOpen className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Date divider example */}
        <div className="flex items-center justify-center my-2">
          <span className="px-3 py-1 rounded-full bg-slate-200/60 text-slate-600 text-[11px] font-medium shadow-2xs">
            Hoy
          </span>
        </div>

        {messages.map((msg) => {
          const isMe = msg.senderId === "me"

          return (
            <div
              key={msg.id}
              className={cn("flex items-end gap-2 max-w-[85%] sm:max-w-[75%]", isMe ? "ml-auto flex-row-reverse" : "mr-auto")}
            >
              {!isMe && (
                <Avatar className="h-7 w-7 border border-slate-200 shrink-0 mb-1">
                  <AvatarImage src={conversation.user.avatar} alt={conversation.user.name} />
                  <AvatarFallback className="text-[10px] bg-slate-200">
                    {getInitials(conversation.user.name)}
                  </AvatarFallback>
                </Avatar>
              )}

              <div
                className={cn(
                  "p-3 rounded-2xl text-xs space-y-1.5 shadow-2xs relative group leading-relaxed",
                  isMe
                    ? "bg-slate-900 text-white rounded-br-xs"
                    : "bg-white text-slate-800 border border-slate-200/80 rounded-bl-xs"
                )}
              >
                {/* Attachment preview if present */}
                {msg.attachment && (
                  <div
                    className={cn(
                      "p-2.5 rounded-lg flex items-center gap-2.5 border mb-2",
                      isMe ? "bg-slate-800/80 border-slate-700 text-slate-100" : "bg-slate-50 border-slate-200 text-slate-800"
                    )}
                  >
                    <div className="p-2 rounded bg-slate-900/10 dark:bg-white/10 shrink-0">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-xs truncate">{msg.attachment.name}</p>
                      <p className="text-[10px] opacity-70">{msg.attachment.size}</p>
                    </div>
                  </div>
                )}

                <p className="whitespace-pre-wrap break-words text-[13px]">{msg.text}</p>

                <div
                  className={cn(
                    "flex items-center justify-end gap-1 text-[10px]",
                    isMe ? "text-slate-400" : "text-slate-400"
                  )}
                >
                  <span>{msg.timestamp}</span>
                  {isMe && (
                    <span>
                      {msg.status === "read" ? (
                        <CheckCheck className="h-3 w-3 text-sky-400" />
                      ) : (
                        <Check className="h-3 w-3 text-slate-400" />
                      )}
                    </span>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form */}
      <div className="p-3 bg-white border-t border-border shrink-0">
        <form onSubmit={handleSend} className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
              title="Adjuntar archivo"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-slate-500 hover:text-slate-900 hover:bg-slate-100 hidden sm:flex"
              title="Emojis"
            >
              <Smile className="h-4 w-4" />
            </Button>
          </div>

          <Input
            type="text"
            placeholder="Escribe un mensaje..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 bg-slate-50 border-slate-200 focus-visible:bg-white transition-colors"
          />

          <Button
            type="submit"
            disabled={!inputText.trim()}
            className="h-10 px-4 bg-slate-900 hover:bg-slate-800 text-white shrink-0 font-medium gap-1.5 transition-colors"
          >
            <span className="hidden sm:inline text-xs">Enviar</span>
            <Send className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>
    </div>
  )
}
