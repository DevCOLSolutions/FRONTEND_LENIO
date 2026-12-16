/** Contratos de IA de Lenio (backend `/ai`). */

export type AiPlan = "lite" | "go" | "pro"

export interface AiModel {
  id: string
  label: string
  hint: string
  provider: string
  minPlan: AiPlan
  isDefault: boolean
  creditMultiplier: number
}

export interface AiUsage {
  planCredits: number
  used: number
  remaining: number
  resetsAtUtc: string
}

export interface AiConversationSummary {
  id: string
  title: string
  modelId: string
  createdAtUtc: string
  lastModifiedAtUtc: string
}

export interface AiStoredMessage {
  id: string
  role: "user" | "assistant"
  content: string
  modelId: string | null
  inputTokens: number
  outputTokens: number
  creditsCharged: number
  isIncomplete: boolean
  createdAtUtc: string
}

export interface AiConversationDetail extends AiConversationSummary {
  messages: AiStoredMessage[]
}

export interface PagedAiConversations {
  items: AiConversationSummary[]
  page: number
  pageSize: number
  totalCount: number
}

export interface AiChatContext {
  screen?: string | null
  classId?: string | null
  documentId?: string | null
}

export interface AiChatRequest {
  conversationId: string | null
  modelId?: string | null
  message: string
  skills?: string[]
  kind?: string | null
  context?: AiChatContext
}

/** Eventos que el servidor emite por SSE durante una respuesta. */
export type AiStreamEvent =
  | { event: "start"; data: { conversationId: string; messageId: string } }
  | { event: "delta"; data: { text: string } }
  | { event: "tool_call"; data: { name: string; summary: string } }
  | { event: "tool_result"; data: { name: string; success: boolean; summary: string } }
  | { event: "action_proposed"; data: { actionId: string; toolName: string; summary: string; expiresAtUtc: string } }
  | { event: "title"; data: { conversationId: string; title: string } }
  | { event: "usage"; data: { inputTokens: number; outputTokens: number; creditsCharged: number } }
  | { event: "done"; data: { conversationId: string; messageId: string } }
  | { event: "error"; data: { code: string; message: string; isIncomplete?: boolean } }

/** Paso de herramienta que se muestra como Marker dentro de la respuesta. */
export interface AiToolStep {
  name: string
  summary: string
  status: "running" | "done" | "error"
}

export interface AiPendingActionView {
  actionId: string
  toolName: string
  summary: string
  expiresAtUtc: string
  status: "pending" | "approved" | "rejected" | "failed"
}

/** Mensaje tal como lo pinta el hilo del chat. */
export interface AiThreadMessage {
  id: string
  role: "user" | "assistant"
  content: string
  /** Cuándo se envió o recibió (ISO); sirve para separar la conversación por días. */
  createdAt: string
  status: "streaming" | "done" | "stopped" | "error"
  steps: AiToolStep[]
  actions: AiPendingActionView[]
  error?: { code: string; message: string }
}
