import { useCallback, useEffect, useReducer, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { apiClient } from "@/lib/api"
import { readSseEvents } from "@/lib/ai/sse"
import { aiErrorMessage, toAiError } from "@/lib/ai/errors"
import { fetchAiConversation } from "@/hooks/ai/use-ai-queries"
import { useWorkspaceGuideStore } from "@/store/workspace-guide-store"
import { answerMessage, storedQuestionnaireView, summarizeAnswers } from "@/lib/ai/questionnaire"
import type { AiChatContext, AiChatRequest, AiPendingActionView, AiQuestionnaire, AiQuestionnaireAnswer, AiStoredAction, AiStreamEvent, AiThreadMessage } from "@/types/ai"

interface ChatState {
  conversationId: string | null
  messages: AiThreadMessage[]
  isStreaming: boolean
  /** Cambia al abrir otra conversación o empezar una nueva: sirve para reiniciar el hilo (por ejemplo, para que se ubique al final). */
  epoch: number
}

type Action =
  | { type: "reset" }
  | { type: "load"; conversationId: string; messages: AiThreadMessage[] }
  | { type: "begin"; user: AiThreadMessage; assistant: AiThreadMessage }
  | { type: "event"; assistantId: string; event: AiStreamEvent }
  | { type: "append"; assistantId: string; text: string }
  | { type: "fail"; assistantId: string; code: string; message: string }
  | { type: "stop"; assistantId: string }
  | { type: "action_patch"; actionId: string; patch: Partial<AiPendingActionView> }
  | { type: "questionnaire_patch"; questionnaireId: string; patch: Partial<AiQuestionnaire> }

const initialState: ChatState = { conversationId: null, messages: [], isStreaming: false, epoch: 0 }

/** Muestra las tarjetas de acciones que esperaban a que el asistente terminara de escribir. */
const revealActions = (m: AiThreadMessage): AiThreadMessage => ({ ...m, actions: m.actions.map((a) => (a.hidden ? { ...a, hidden: false } : a)) })

const mapAssistant = (state: ChatState, id: string, fn: (m: AiThreadMessage) => AiThreadMessage): ChatState => ({
  ...state,
  messages: state.messages.map((m) => (m.id === id ? fn(m) : m)),
})

function reducer(state: ChatState, action: Action): ChatState {
  switch (action.type) {
    case "reset":
      return { ...initialState, epoch: state.epoch + 1 }
    case "load":
      return { conversationId: action.conversationId, messages: action.messages, isStreaming: false, epoch: state.epoch + 1 }
    case "begin":
      return { ...state, isStreaming: true, messages: [...state.messages, action.user, action.assistant] }
    case "append":
      return mapAssistant(state, action.assistantId, (m) => ({ ...m, content: m.content + action.text }))
    case "stop":
      return { ...mapAssistant(state, action.assistantId, (m) => ({ ...revealActions(m), status: "stopped" })), isStreaming: false }
    case "fail":
      return {
        ...mapAssistant(state, action.assistantId, (m) => ({ ...revealActions(m), status: "error", error: { code: action.code, message: action.message }, steps: m.steps.map((s) => (s.status === "running" ? { ...s, status: "error" } : s)) })),
        isStreaming: false,
      }
    case "questionnaire_patch":
      return { ...state, messages: state.messages.map((m) => (m.questionnaire?.questionnaireId === action.questionnaireId ? { ...m, questionnaire: { ...m.questionnaire, ...action.patch } } : m)) }
    case "action_patch":
      return { ...state, messages: state.messages.map((m) => ({ ...m, actions: m.actions.map((a) => (a.actionId === action.actionId ? { ...a, ...action.patch } : a)) })) }
    case "event": {
      const { event } = action
      switch (event.event) {
        case "start":
          return { ...state, conversationId: event.data.conversationId }
        case "tool_call":
          return mapAssistant(state, action.assistantId, (m) => ({ ...m, steps: [...m.steps, { name: event.data.name, summary: event.data.label || event.data.summary, status: "running" }] }))
        case "tool_result":
          return mapAssistant(state, action.assistantId, (m) => {
            // Cierra el último paso en curso de esa herramienta.
            let closed = false
            const steps = [...m.steps].reverse().map((s) => {
              if (!closed && s.name === event.data.name && s.status === "running") {
                closed = true
                return { ...s, summary: event.data.label || s.summary, durationMs: event.data.durationMs ?? null, resultSummary: event.data.resultSummary || (event.data.summary !== s.summary ? event.data.summary : null) || null, status: event.data.success ? ("done" as const) : ("error" as const) }
              }
              return s
            })
            return { ...m, steps: steps.reverse() }
          })
        case "action_proposed":
          return mapAssistant(state, action.assistantId, (m) => ({ ...m, actions: [...m.actions, { actionId: event.data.actionId, toolName: event.data.toolName ?? event.data.tool ?? "", summary: event.data.summary, expiresAtUtc: event.data.expiresAtUtc, fields: event.data.fields, card: event.data.card ?? null, status: "pending", hidden: true }] }))
        case "questionnaire":
          return mapAssistant(state, action.assistantId, (m) => ({ ...m, questionnaire: { questionnaireId: event.data.questionnaireId, title: event.data.title, items: event.data.items, status: "pending" } }))
        case "usage":
          return mapAssistant(state, action.assistantId, revealActions)
        case "done":
          return { ...mapAssistant(state, action.assistantId, (m) => ({ ...revealActions(m), status: "done" })), conversationId: event.data.conversationId, isStreaming: false }
        default:
          return state
      }
    }
  }
}

/** El servidor describe el estado con palabras en inglés; la tarjeta usa las suyas. */
const STORED_STATUS: Record<string, AiPendingActionView["status"]> = {
  Pending: "pending",
  Confirmed: "approved",
  Rejected: "rejected",
  Expired: "expired",
  Failed: "failed",
}

function storedActionView(a: AiStoredAction): AiPendingActionView {
  const expired = a.status === "Pending" && new Date(a.expiresAtUtc).getTime() <= Date.now()
  return {
    actionId: a.id,
    toolName: a.toolName,
    summary: a.summary,
    expiresAtUtc: a.expiresAtUtc,
    fields: a.fields,
    card: a.card ?? null,
    status: expired ? "expired" : (STORED_STATUS[a.status] ?? "failed"),
    resultMessage: a.resultMessage,
    resultEntityType: a.resultEntityType,
    resultEntityId: a.resultEntityId,
  }
}

let counter = 0
const localId = (prefix: string) => `${prefix}-${++counter}`

interface Options {
  /** nanoId del espacio (el de la URL `/w/{nanoId}`). */
  workspaceId: string | undefined
}

export interface SendOptions {
  modelId?: string | null
  skills?: string[]
  kind?: string | null
  context?: AiChatContext
}

/**
 * Conversación con IA de Lenio: envía el mensaje, lee la respuesta por SSE y mantiene el hilo.
 * El texto que llega se agrupa por cuadro de animación para no volver a pintar en cada fragmento.
 */
export function useAiChat({ workspaceId }: Options) {
  const queryClient = useQueryClient()
  /** Si el servidor bloqueó por permisos, se consulta de nuevo para que el aviso aparezca en el siguiente intento. */
  const refreshAccess = (code: string) => {
    if (code !== "Ai.ConsentRequired" && code !== "Ai.WorkspaceDisabled") return
    void queryClient.invalidateQueries({ queryKey: ["ai", "consent"] })
    void queryClient.invalidateQueries({ queryKey: ["ai", "settings", workspaceId] })
  }
  const [state, dispatch] = useReducer(reducer, initialState)
  const abortRef = useRef<AbortController | null>(null)
  const conversationRef = useRef<string | null>(null)
  const lastRef = useRef<{ text: string; options: SendOptions } | null>(null)

  useEffect(() => {
    conversationRef.current = state.conversationId
  }, [state.conversationId])

  // Si se cierra la pantalla en medio de una respuesta, se cancela.
  useEffect(() => () => abortRef.current?.abort(), [])

  /** Lee la respuesta por SSE y la va pintando en el mensaje del asistente. Sirve para mensajes nuevos y para las respuestas a un cuestionario. */
  const runStream = useCallback(
    async (assistantId: string, open: (signal: AbortSignal) => Promise<Response>, isNewConversation: boolean) => {
      if (!workspaceId) return
      const controller = new AbortController()
      abortRef.current = controller
      let pending = ""
      let frame = 0
      const flush = () => {
        frame = 0
        if (!pending) return
        const chunk = pending
        pending = ""
        dispatch({ type: "append", assistantId, text: chunk })
      }

      try {
        const response = await open(controller.signal)
        if (!response.body) throw new Error("Sin cuerpo")
        let finished = false
        for await (const event of readSseEvents(response.body)) {
          if (event.event === "delta") {
            pending += event.data.text
            if (!frame) frame = requestAnimationFrame(flush)
            continue
          }
          if (frame) cancelAnimationFrame(frame)
          flush()
          if (event.event === "error") {
            refreshAccess(event.data.code)
            dispatch({ type: "fail", assistantId, code: event.data.code, message: aiErrorMessage(event.data.code, event.data.message) })
            finished = true
            break
          }
          dispatch({ type: "event", assistantId, event })
          if (event.event === "done") finished = true
        }
        if (frame) cancelAnimationFrame(frame)
        flush()
        if (!finished) dispatch({ type: "fail", assistantId, code: "Ai.StreamInterrupted", message: aiErrorMessage("Ai.StreamInterrupted") })
        else useWorkspaceGuideStore.getState().mark(workspaceId, "aiExplored")
      } catch (error) {
        if (frame) cancelAnimationFrame(frame)
        flush()
        if (controller.signal.aborted) dispatch({ type: "stop", assistantId })
        else {
          const { code, message: errorMessage } = toAiError(error)
          refreshAccess(code)
          dispatch({ type: "fail", assistantId, code, message: errorMessage })
        }
      } finally {
        abortRef.current = null
        void queryClient.invalidateQueries({ queryKey: ["ai", "usage", workspaceId] })
        // La lista de conversaciones solo cambia cuando nace una nueva (con su título); no en cada mensaje.
        if (isNewConversation) void queryClient.invalidateQueries({ queryKey: ["ai", "conversations", workspaceId] })
      }
    },
    [workspaceId, queryClient] // eslint-disable-line react-hooks/exhaustive-deps
  )

  const send = useCallback(
    async (text: string, options: SendOptions = {}) => {
      const message = text.trim()
      if (!message || !workspaceId || abortRef.current) return
      lastRef.current = { text: message, options }
      const isNewConversation = conversationRef.current === null

      const assistantId = localId("assistant")
      dispatch({
        type: "begin",
        user: { id: localId("user"), role: "user", content: message, createdAt: new Date().toISOString(), status: "done", steps: [], actions: [] },
        assistant: { id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString(), status: "streaming", steps: [], actions: [] },
      })

      const body: AiChatRequest = {
        conversationId: conversationRef.current,
        modelId: options.modelId ?? null,
        message,
        skills: options.skills,
        kind: options.kind ?? null,
        context: options.context,
      }
      await runStream(assistantId, (signal) => apiClient.stream(`/workspaces/${workspaceId}/ai/chat`, body, { signal, workspaceId }), isNewConversation)
    },
    [workspaceId, runStream]
  )

  /** Responde un cuestionario: lo cierra, muestra la respuesta como mensaje de la persona y sigue la conversación. */
  const answerQuestionnaire = useCallback(
    async (questionnaire: AiQuestionnaire, answer: AiQuestionnaireAnswer) => {
      const conversationId = conversationRef.current
      if (!workspaceId || !conversationId || abortRef.current) return
      lastRef.current = null
      const assistantId = localId("assistant")
      dispatch({
        type: "questionnaire_patch",
        questionnaireId: questionnaire.questionnaireId,
        patch: { status: answer.skipped ? "skipped" : "answered", answerSummary: answer.skipped ? undefined : summarizeAnswers(questionnaire, answer) },
      })
      dispatch({
        type: "begin",
        user: { id: localId("user"), role: "user", content: answerMessage(questionnaire, answer), createdAt: new Date().toISOString(), status: "done", steps: [], actions: [] },
        assistant: { id: assistantId, role: "assistant", content: "", createdAt: new Date().toISOString(), status: "streaming", steps: [], actions: [] },
      })
      await runStream(
        assistantId,
        (signal) => apiClient.stream(`/workspaces/${workspaceId}/ai/conversations/${conversationId}/questionnaires/${questionnaire.questionnaireId}/answer`, answer, { signal, workspaceId }),
        false
      )
    },
    [workspaceId, runStream]
  )

  const stop = useCallback(() => abortRef.current?.abort(), [])

  const retry = useCallback(() => {
    const last = lastRef.current
    if (last) void send(last.text, last.options)
  }, [send])

  const reset = useCallback(() => {
    abortRef.current?.abort()
    dispatch({ type: "reset" })
  }, [])

  /** Abre una conversación guardada. */
  const load = useCallback(
    async (conversationId: string) => {
      if (!workspaceId) return
      abortRef.current?.abort()
      const detail = await fetchAiConversation(workspaceId, conversationId)
      dispatch({
        type: "load",
        conversationId: detail.id,
        messages: detail.messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          createdAt: m.createdAtUtc,
          status: m.isIncomplete ? "stopped" : "done",
          steps: [],
          actions: (m.actions ?? []).map(storedActionView),
          questionnaire: m.questionnaire ? storedQuestionnaireView(m.questionnaire, Date.now()) : null,
        })),
      })
    },
    [workspaceId]
  )

  const patchAction = useCallback((actionId: string, patch: Partial<AiPendingActionView>) => dispatch({ type: "action_patch", actionId, patch }), [])

  return { ...state, send, stop, retry, reset, load, patchAction, answerQuestionnaire }
}
