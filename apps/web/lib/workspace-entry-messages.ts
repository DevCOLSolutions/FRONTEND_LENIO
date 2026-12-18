/** Lo que Lenio "dice" mientras el espacio termina de cargar: una frase tras otra, cada una con su propia duración. */
export interface EntryMessage {
    text: string
    /** Cuánto se queda en pantalla, en milisegundos. */
    ms: number
}

const MESSAGES: { text: string; ms: number }[] = [
    { text: "Estoy preparando tu espacio de trabajo…", ms: 1900 },
    { text: "Estoy abriendo tus clases…", ms: 1500 },
    { text: "Estoy revisando tu año escolar…", ms: 1700 },
    { text: "Estoy ordenando tu agenda de la semana…", ms: 1300 },
    { text: "Estoy buscando tus documentos más recientes…", ms: 2100 },
    { text: "Estoy acomodando tus estudiantes en sus grupos…", ms: 1600 },
    { text: "Estoy consultando los periodos de tu año…", ms: 1400 },
    { text: "Estoy repasando tus próximas evaluaciones…", ms: 1800 },
    { text: "Estoy trayendo tus planeaciones…", ms: 2200 },
    { text: "Estoy mirando qué tareas están por vencer…", ms: 1250 },
    { text: "Estoy revisando tu horario de clases…", ms: 1650 },
    { text: "Estoy cargando tu repositorio de archivos…", ms: 1950 },
    { text: "Estoy ordenando tus formatos de Lenio Lab…", ms: 1350 },
    { text: "Estoy sincronizando tus equipos de trabajo…", ms: 2050 },
    { text: "Estoy repasando los anuncios de tus clases…", ms: 1550 },
    { text: "Estoy preparando tu asistente de IA…", ms: 1750 },
    { text: "Estoy encontrando los días no lectivos de tu calendario…", ms: 1450 },
    { text: "Estoy poniendo cada cosa en su lugar…", ms: 1850 },
    { text: "Estoy afinando los últimos detalles…", ms: 2000 },
    { text: "Ya casi: estoy abriendo tu espacio…", ms: 1100 },
]

/**
 * Las frases en orden: la primera saluda por el nombre y la última siempre es el cierre.
 * Si no hay nombre, la primera va sin saludo.
 */
export function entryMessages(firstName?: string): EntryMessage[] {
    const name = firstName?.trim()
    return MESSAGES.map((message, index) => (index === 0 && name ? { ...message, text: `Hola, ${name}. ${message.text}` } : message))
}
