"use client"

import React, { useState } from "react"
import { ChatList } from "./chat-list"
import { ChatRoom } from "./chat-room"
import { UserProfilePanel } from "./user-profile-panel"
import { INITIAL_CONVERSATIONS, INITIAL_MESSAGES } from "./mock-data"
import { ConversationCategory, Message } from "./types"

export function InboxView() {
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS)
  const [messagesMap, setMessagesMap] = useState<Record<string, Message[]>>(INITIAL_MESSAGES)
  const [activeConversationId, setActiveConversationId] = useState<string>("conv-1")
  const [searchQuery, setSearchQuery] = useState("")
  const [activeCategory, setActiveCategory] = useState<ConversationCategory>("all")
  const [isProfileOpen, setIsProfileOpen] = useState(true)

  const activeConversation = conversations.find((c) => c.id === activeConversationId) || conversations[0]
  const activeMessages = messagesMap[activeConversationId] || []

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id)
    // Clear unread count when opening conversation
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    )
  }

  const handleSendMessage = (text: string) => {
    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      conversationId: activeConversationId,
      senderId: "me",
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      status: "sent",
    }

    // Update message stream for active conversation
    setMessagesMap((prev) => ({
      ...prev,
      [activeConversationId]: [...(prev[activeConversationId] || []), newMessage],
    }))

    // Update conversation preview in sidebar
    setConversations((prev) =>
      prev.map((c) =>
        c.id === activeConversationId
          ? {
              ...c,
              lastMessageText: text,
              lastMessageTime: "Ahora",
            }
          : c
      )
    )
  }

  return (
    <div className="flex h-full w-full overflow-hidden bg-background">
      {/* Column 1: Conversations Sidebar */}
      <ChatList
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={handleSelectConversation}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
      />

      {/* Column 2: Chat Room Area */}
      {activeConversation ? (
        <ChatRoom
          conversation={activeConversation}
          messages={activeMessages}
          onSendMessage={handleSendMessage}
          isProfileOpen={isProfileOpen}
          onToggleProfile={() => setIsProfileOpen((prev) => !prev)}
        />
      ) : (
        <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">
          Selecciona una conversación para comenzar a chatear.
        </div>
      )}

      {/* Column 3: Basic User Profile Panel */}
      {activeConversation && isProfileOpen && (
        <UserProfilePanel
          conversation={activeConversation}
          onClose={() => setIsProfileOpen(false)}
        />
      )}
    </div>
  )
}
