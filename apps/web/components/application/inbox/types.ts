export type MessageStatus = "sent" | "delivered" | "read"

export interface SharedFile {
  id: string
  name: string
  size: string
  type: "pdf" | "image" | "doc" | "archive"
  url?: string
  date: string
}

export interface ConversationUser {
  id: string
  name: string
  avatar: string
  role: string
  isOnline: boolean
  lastSeen?: string
  email: string
  phone: string
  bio?: string
  departmentOrGrade: string
  commonClasses: string[]
}

export interface Message {
  id: string
  conversationId: string
  senderId: string
  text: string
  timestamp: string
  status: MessageStatus
  attachment?: {
    name: string
    size: string
    type: "pdf" | "image" | "doc"
  }
}

export type ConversationCategory = "all" | "unread" | "students" | "teachers"

export interface Conversation {
  id: string
  user: ConversationUser
  lastMessageText: string
  lastMessageTime: string
  unreadCount: number
  category: "students" | "teachers" | "parents"
  pinned?: boolean
  sharedFiles: SharedFile[]
}
