import { ApiError } from "@/lib/api/errors"

/** Mensajes en español para los códigos de error de IA de Lenio. */
const MESSAGES: Record<string, string> = {
  "Ai.EmptyMessage": "Escribe un mensaje para empezar.",
  "Ai.MessageTooLong": "El mensaje es demasiado largo. Acórtalo e inténtalo de nuevo.",
  "Ai.InvalidSkill": "Una de las habilidades elegidas no está disponible.",
  "Ai.InvalidModel": "El modelo elegido no está disponible.",
  "Ai.InsufficientCredits": "Ya usaste todos los créditos de IA de este mes.",
  "Ai.ModelNotAllowed": "Tu plan no incluye este modelo.",
  "Ai.ConversationNotFound": "No encontramos esta conversación.",
  "Ai.RateLimited": "Estás enviando mensajes muy rápido. Espera un momento.",
  "Ai.ProviderUnavailable": "IA de Lenio no está disponible en este momento. Inténtalo de nuevo en unos minutos.",
  "Ai.ContentBlocked": "No puedo responder a esa solicitud. Prueba con otra formulación.",
  "Ai.StreamInterrupted": "La conexión con IA de Lenio se cortó antes de terminar la respuesta. Inténtalo de nuevo.",
  "Ai.ActionNotFound": "No encontramos esta acción.",
  "Ai.ActionAlreadyResolved": "Esta acción ya se había procesado.",
  "Ai.ActionExpired": "La propuesta venció. Pídesela de nuevo a IA de Lenio.",
  "Ai.QuestionnaireNotFound": "No encontramos esas preguntas. Vuelve a pedírselo a IA de Lenio.",
  "Ai.QuestionnaireClosed": "Esas preguntas ya se respondieron o vencieron. Vuelve a pedírselo a IA de Lenio.",
  "Ai.InvalidQuestionnaireAnswer": "Esa respuesta no es una de las opciones. Elige otra e inténtalo de nuevo.",
  "Ai.InvalidOverride": "Revisa el nombre, el color o el icono de la clase e inténtalo de nuevo.",
  "Ai.WorkspaceHasNoPeriods": "Este espacio no tiene periodos definidos. Elige otra distribución para la clase.",
  "Ai.InvalidPeriodMode": "No pudimos entender la distribución de periodos. Elige una de las opciones.",
  "Ai.ToolDisabled": "Esta acción no está disponible por ahora.",
  "Ai.ToolExecutionFailed": "No pudimos completar la acción. Inténtalo de nuevo.",
  "CalendarEvent.Forbidden": "No tienes permiso para crear este evento.",
  "Ai.ConsentRequired": "Para usar IA de Lenio primero debes aceptar cómo usa tus datos.",
  "Ai.ConsentVersionMismatch": "Los textos cambiaron. Vuelve a abrir el aviso y acéptalo de nuevo.",
  "Ai.WorkspaceDisabled": "IA de Lenio no está activada en este espacio. Pídele a un administrador que la active.",
  "Ai.Forbidden": "Solo un propietario o administrador puede hacer este cambio.",
  "Ai.SettingNotApplicable": "Este ajuste no aplica a espacios personales.",
  "Ai.UserContextTooLong": "Tu contexto es demasiado largo. Acórtalo e inténtalo de nuevo.",
  "Ai.UserContextSensitiveData": "Quita correos, teléfonos o números largos del texto. No escribas datos personales ni de estudiantes.",
  "Ai.Timeout": "La respuesta tardó demasiado. Inténtalo de nuevo.",
}

export function aiErrorMessage(code: string | undefined, fallback?: string): string {
  return (code && MESSAGES[code]) || fallback || "No pudimos completar la respuesta. Inténtalo de nuevo."
}

/** Extrae el código y el mensaje de un error de la API antes de que empiece el flujo. */
export function toAiError(error: unknown): { code: string; message: string } {
  if (error instanceof ApiError) {
    const code = error.code ?? error.data?.code ?? "Ai.Unknown"
    return { code, message: aiErrorMessage(code, error.message) }
  }
  return { code: "Ai.Unknown", message: aiErrorMessage(undefined) }
}
