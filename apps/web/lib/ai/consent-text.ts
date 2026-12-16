/**
 * Texto del aviso de uso de datos de IA de Lenio. Está separado del componente para poder revisarlo
 * y cambiarlo sin tocar la pantalla. La versión que se acepta la define el servidor (`currentPolicyVersion`).
 * Se redacta en términos generales (qué tipo de información, no una lista de funciones) para no quedar
 * corto cuando IA de Lenio sepa hacer más; si el alcance cambia de verdad, se sube la versión y se vuelve a preguntar.
 * Pendiente: revisión de un abogado antes de producción.
 */
export const AI_CONSENT_TEXT = {
  title: "Antes de empezar",
  intro: "IA de Lenio usa Gemini, de Google. Lo que le escribes viaja a los servidores de Google para poder responderte. Elige cuánto quieres que conozca de tu trabajo.",
  options: {
    Basic: {
      title: "Solo lo básico",
      description: "Únicamente lo que escribes en la conversación. IA de Lenio responde sin conocerte y sin consultar tu trabajo en Lenio.",
    },
    WorkContext: {
      title: "Contexto de mi trabajo",
      badge: "Recomendado",
      description: "Tu perfil, tus espacios y la información de tu trabajo en Lenio que necesite para ayudarte, como tus clases, tu agenda y tus documentos. Las respuestas son más útiles y puede hacer cosas por ti, siempre con tu aprobación.",
    },
  },
  never: "Nunca usa datos de tus estudiantes.",
  scope: "Si en el futuro IA de Lenio usa otro tipo de información, te lo avisaremos y volveremos a preguntarte.",
  change: "Puedes cambiar tu elección o retirarla cuando quieras en Tu cuenta, IA y privacidad.",
  workspaceOffTitle: "IA de Lenio no está activada en este espacio",
  workspaceUnavailable: "El plan School todavía no incluye IA de Lenio. Cuando esté disponible, la verás activa aquí.",
  workspaceOffAdmin: "En los espacios institucionales, un propietario o administrador debe activarla primero. Puedes hacerlo ahora.",
  workspaceOffMember: "En los espacios institucionales, un propietario o administrador debe activarla primero. Pídeselo y vuelve a intentarlo.",
} as const
