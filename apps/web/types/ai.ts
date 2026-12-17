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

/** Dato ya formateado que el servidor muestra en la tarjeta de una acción (Título, Fecha, Hora…). */
/** Tarjeta estructurada de una propuesta sobre un evento de la agenda. */
export interface AiEventCard {
  kind: "calendarEvent"
  operation: "create" | "update" | "delete"
  event: {
    eventId?: string
    title: string
    type: string
    typeLabel?: string
    isAllDay: boolean
    startLocal: string
    endLocal?: string
    timezone?: string
    location?: string | null
    description?: string | null
  }
  changes?: { field: string; label: string; before: string; after: string }[]
  conflict?: { title: string; startLocal: string; endLocal?: string } | null
}

/** Tarjeta de propuesta para crear una clase. */
export interface AiClassCard {
  kind: "class"
  operation: "create"
  class: {
    name: string
    area: { id?: string | null; name: string; isNew?: boolean }
    subject: { id?: string | null; name: string; isNew?: boolean }
    grade: { id?: string | null; name: string }
    courseIdentifier?: string | null
    academicYear: number
    /** Id de la paleta de Lenio (por ejemplo "slate"). */
    colorId: string
    iconId?: string | null
    periods?: { mode: string; count?: number; label?: string } | null
    /** Sistema de evaluación con el que se crea la clase (por ejemplo la escala del MEN de 1,0 a 5,0). */
    evaluation?: { name: string; type?: string; min?: number; max?: number; passing?: number } | null
    /** Lo que se crea con valores por defecto del espacio. */
    defaults?: string[]
    /** Lo que queda para después (horario, estudiantes). */
    pending?: string[]
  }
  conflict?: { name: string; academicYear?: number } | null
}

/** Tarjeta de propuesta para crear un sistema de evaluación (plantilla de valoración). */
export interface AiGradingTemplateCard {
  kind: "gradingTemplate"
  operation: "create"
  template: {
    name: string
    /** Solo si sale de una escala predefinida, por ejemplo "Escala nacional de desempeños". */
    presetLabel?: string | null
    scaleType: string
    min: number
    max: number
    passing: number
    decimalPlaces: number
    willBeDefault?: boolean
    levels: { name: string; shortCode?: string | null; min: number; max: number; isPassing: boolean; colorId: string }[]
  }
  /** Botón que, al aprobar, retoma lo que la persona pidió (por ejemplo crear la clase). */
  followUp?: { label: string; message: string } | null
  conflict?: { name: string } | null
}

export type AiActionCard = AiEventCard | AiClassCard | AiGradingTemplateCard

/** Lo que la persona ajusta en la tarjeta de clase antes de aprobar. */
export interface AiClassOverrides {
  name?: string
  colorId?: string
  iconId?: string
}

/** Lo que la persona ajusta en la tarjeta del sistema de evaluación antes de aprobar. */
export interface AiTemplateOverrides {
  name?: string
  passing?: number
}

/** Ajustes que se envían al aprobar una propuesta. */
export type AiActionOverrides = AiClassOverrides | AiTemplateOverrides

/** Cuestionario que IA de Lenio le muestra a la persona cuando le falta un dato. */
export interface AiQuestionnaireItem {
  name: string
  required: boolean
  multiple?: boolean
  prompt: string
  description?: string | null
  choices: { value: string; label: string; description?: string | null }[]
  input?: { label: string; placeholder?: string } | null
}

export interface AiQuestionnaire {
  questionnaireId: string
  title?: string | null
  items: AiQuestionnaireItem[]
  status?: "pending" | "answered" | "skipped" | "expired"
  /** Resumen de lo que respondió la persona, para mostrarlo cuando el cuestionario ya se cerró. */
  answerSummary?: string[]
}

/** Respuesta de la persona: el valor elegido (o lista), y el texto escrito si usó la otra respuesta. */
export interface AiQuestionnaireAnswer {
  answers: Record<string, string | string[]>
  custom?: Record<string, string>
  skipped?: boolean
}

export interface AiActionField {
  label: string
  value: string
}

/** Respuesta de aprobar o descartar una acción. */
export interface AiActionResult {
  id: string
  toolName: string
  summary: string
  status: string
  resultMessage?: string | null
  resultEntityType?: string | null
  resultEntityId?: string | null
}

/** Acción tal como la devuelve una conversación guardada. */
export interface AiStoredAction extends AiActionResult {
  fields?: AiActionField[]
  card?: AiActionCard | null
  expiresAtUtc: string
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
  actions?: AiStoredAction[]
  questionnaire?: { questionnaireId: string; title?: string | null; items: AiQuestionnaireItem[]; status: string; expiresAtUtc?: string | null; answers?: unknown; resolvedAtUtc?: string | null } | null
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
  | { event: "questionnaire"; data: { questionnaireId: string; title?: string | null; items: AiQuestionnaireItem[]; expiresAtUtc?: string } }
  | { event: "tool_call"; data: { name: string; summary: string; label?: string | null } }
  | { event: "tool_result"; data: { name: string; success: boolean; summary: string; label?: string | null; durationMs?: number | null; resultSummary?: string | null } }
  | { event: "action_proposed"; data: { actionId: string; /** El servidor lo envía como `tool`. */ tool?: string; toolName?: string; summary: string; expiresAtUtc: string; fields?: AiActionField[]; card?: AiActionCard | null } }
  | { event: "title"; data: { conversationId: string; title: string } }
  | { event: "usage"; data: { inputTokens: number; outputTokens: number; creditsCharged: number } }
  | { event: "done"; data: { conversationId: string; messageId: string } }
  | { event: "error"; data: { code: string; message: string; isIncomplete?: boolean } }

/** Paso de herramienta que se muestra como Marker dentro de la respuesta. */
export interface AiToolStep {
  name: string
  summary: string
  status: "running" | "done" | "error"
  /** Cuánto tardó el paso, cuando el servidor lo informa. */
  durationMs?: number | null
  /** Resumen corto de lo que encontramos o hicimos en este paso. */
  resultSummary?: string | null
}

export interface AiPendingActionView {
  actionId: string
  toolName: string
  summary: string
  expiresAtUtc: string
  fields?: AiActionField[]
  card?: AiActionCard | null
  /** "approving" mientras se espera la respuesta del servidor. */
  status: "pending" | "approving" | "approved" | "rejected" | "failed" | "expired"
  resultMessage?: string | null
  resultEntityType?: string | null
  resultEntityId?: string | null
  /** Por qué no se pudo aprobar; si la acción sigue pendiente, se puede reintentar. */
  errorMessage?: string | null
  /** Llegó antes que el texto de cierre del asistente: se oculta hasta que termine de escribir, para que primero se lea la respuesta. */
  hidden?: boolean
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
  /** Preguntas que IA de Lenio le hace a la persona cuando le falta un dato. */
  questionnaire?: AiQuestionnaire | null
  error?: { code: string; message: string }
}

/** Qué datos de la persona puede usar IA de Lenio. "None": no puede usarla; "Basic": solo sus mensajes; "WorkContext": también el contexto de su trabajo. */
export type AiConsentLevel = "None" | "Basic" | "WorkContext"

export interface AiConsent {
  level: AiConsentLevel
  /** Lo que el servidor aplica hoy: "None" si falta aceptar la versión vigente. */
  effectiveLevel: AiConsentLevel
  policyVersion?: string | null
  currentPolicyVersion: string
  requiresReconsent: boolean
  acceptedAtUtc?: string | null
  withdrawnAtUtc?: string | null
  termsUrl?: string | null
  privacyUrl?: string | null
}

export interface AiWorkspaceSettings {
  isEnabled: boolean
  canManage: boolean
  workspaceType?: string
  enabledAtUtc?: string | null
  enabledByName?: string | null
  /** Por qué la IA no está disponible en este espacio (por ejemplo, "NotIncludedInPlan" en School). */
  unavailableReason?: string | null
}

export interface AiContextLine {
  label: string
  value: string
}

export interface AiContextPreview {
  level: AiConsentLevel
  items: AiContextLine[]
}

/** Contexto que la persona escribe para IA de Lenio. Es suyo y privado, por espacio. */
export interface AiUserContext {
  responseStyle: string
  practice: string
  pedagogicalPreferences: string
  fixedInstructions: string
  updatedAtUtc?: string | null
  limits?: { maxWordsPerField: number; maxWordsTotal: number }
  /** Por qué no se puede guardar en este espacio (por ejemplo "NotIncludedInPlan" en School). */
  unavailableReason?: string | null
  consentLevel?: AiConsentLevel
}

export type AiUserContextFields = Pick<AiUserContext, "responseStyle" | "practice" | "pedagogicalPreferences" | "fixedInstructions">
