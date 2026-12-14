export type DayPeriod = "manana" | "tarde" | "noche"

interface Greeting {
    text: string
    /** Solo se usa en este momento del día; sin valor sirve a cualquier hora. */
    period?: DayPeriod
    /** Solo tiene sentido si ya hay documentos creados. */
    needsDocs?: boolean
}

/** Saludos de Lenio Lab. `{nombre}` se reemplaza por el nombre de la persona. */
const GREETINGS: Greeting[] = [
    { text: "Buenos días, {nombre}. ¿Qué creamos hoy?", period: "manana" },
    { text: "Buenas tardes, {nombre}. ¿Qué vamos a construir?", period: "tarde" },
    { text: "Buenas noches, {nombre}. Una última idea antes de cerrar.", period: "noche" },
    { text: "¡Temprano y con ideas, {nombre}! Empecemos.", period: "manana" },
    { text: "Creando a esta hora, {nombre}. Hagámoslo rápido.", period: "noche" },
    { text: "Hola, {nombre}. ¿Qué quieres crear?" },
    { text: "{nombre}, el Lienzo está listo." },
    { text: "¿Qué armamos hoy, {nombre}?" },
    { text: "Cuéntame tu idea, {nombre}." },
    { text: "Hola de nuevo, {nombre}. ¿Retomamos lo que estabas creando?", needsDocs: true },
    { text: "¿Guía, formato o taller, {nombre}?" },
    { text: "{nombre}, ¿qué documento necesitas hoy?" },
    { text: "De la idea al documento, {nombre}. ¿Empezamos?" },
    { text: "{nombre}, describe lo que imaginas y lo armamos." },
    { text: "Página en blanco, {nombre}. ¿Qué le ponemos?" },
    { text: "Toda gran guía empieza con una idea, {nombre}." },
    { text: "{nombre}, convirtamos tu idea en algo listo para usar." },
    { text: "Menos formato, más idea. ¿Qué creamos, {nombre}?" },
    { text: "Tú pones la idea, {nombre}; yo la construyo contigo." },
    { text: "¿Qué vas a crear hoy, {nombre}?" },
]

export function dayPeriodOf(hour: number): DayPeriod {
    if (hour >= 5 && hour < 12) return "manana"
    if (hour >= 12 && hour < 19) return "tarde"
    return "noche"
}

/** Número estable entre 0 y 1 a partir de un texto (el mismo texto siempre da el mismo número). */
function stableFraction(seed: string): number {
    let hash = 2166136261
    for (let i = 0; i < seed.length; i++) hash = Math.imul(hash ^ seed.charCodeAt(i), 16777619)
    return (hash >>> 0) / 4294967296
}

/**
 * Elige un saludo que corresponda al momento del día. La elección depende del día y del momento,
 * no del azar: al recargar la página se ve el mismo saludo hasta que cambie el día o el momento.
 */
export function pickGreeting({ date, hour, name, hasDocs }: { date: string; hour: number; name?: string; hasDocs: boolean }): string {
    const period = dayPeriodOf(hour)
    const options = GREETINGS.filter((g) => (!g.period || g.period === period) && (!g.needsDocs || hasDocs))
    const random = stableFraction(`${date}|${period}`)
    const text = options[Math.floor(random * options.length)]!.text
    if (name) return text.replace("{nombre}", name)
    // Sin nombre: se quita junto con su coma.
    return text.replace(/, \{nombre\}|\{nombre\}, /, "").replace("{nombre}", "").replace(/^\p{Ll}/u, (c) => c.toUpperCase())
}
