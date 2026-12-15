export type DayPeriod = "manana" | "tarde" | "noche"

interface Greeting {
    /** Saludo sin nombre: es el que se usa casi siempre. */
    text: string
    /** Versión con el nombre; `{nombre}` se reemplaza. Solo se usa de vez en cuando. */
    named?: string
    /** Solo se usa en este momento del día; sin valor sirve a cualquier hora. */
    period?: DayPeriod
    /** Solo tiene sentido si ya hay documentos creados. */
    needsDocs?: boolean
    /** Solo tiene sentido si el espacio aún no tiene clases. */
    needsNoClasses?: boolean
}

/** Saludos del asistente de Lenio: hablan de lo que se puede hacer en la app, no de un solo módulo. */
const GREETINGS: Greeting[] = [
    { text: "Buenos días. ¿Qué planeamos hoy?", named: "Buenos días, {nombre}. ¿Qué planeamos hoy?", period: "manana" },
    { text: "Buenas tardes. ¿En qué avanzamos?", named: "Buenas tardes, {nombre}. ¿En qué avanzamos?", period: "tarde" },
    { text: "Buenas noches. Una última tarea y cerramos.", named: "Buenas noches, {nombre}. Una última tarea y cerramos.", period: "noche" },
    { text: "Empezar temprano ayuda. ¿Por dónde arrancamos?", period: "manana" },
    { text: "Tu espacio está listo para trabajar." },
    { text: "Enseñar también se planea. ¿Empezamos?" },
    { text: "Menos papeleo, más tiempo para enseñar." },
    { text: "Aquí tienes todo lo de tu espacio, en un solo lugar." },
    { text: "Pídeme lo que necesites. Lo resolvemos juntos.", named: "{nombre}, pídeme lo que necesites." },
    { text: "¿Qué enseñamos hoy?", named: "¿Qué enseñamos hoy, {nombre}?" },
    { text: "Retomemos lo que dejaste a medias.", named: "Hola de nuevo, {nombre}. ¿Retomamos?", needsDocs: true },
    { text: "Lo último que hiciste te está esperando.", needsDocs: true },
    { text: "Empecemos por tu primera clase.", needsNoClasses: true },
    { text: "Un espacio nuevo, mucho por organizar.", needsNoClasses: true },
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

/** Proporción de días en que, si el saludo lo permite, se usa el nombre (1 de cada 4). */
const NAME_SHARE = 0.25

/**
 * Elige un saludo que corresponda al momento del día y al estado del espacio. La elección depende del día y
 * del momento, no del azar: al recargar se ve el mismo saludo hasta que cambie el día o el momento.
 * El nombre solo aparece algunas veces y nunca si no se conoce.
 */
export function pickGreeting({ date, hour, name, hasDocs, hasClasses = true }: { date: string; hour: number; name?: string; hasDocs: boolean; hasClasses?: boolean }): string {
    const period = dayPeriodOf(hour)
    const options = GREETINGS.filter(
        (g) => (!g.period || g.period === period) && (!g.needsDocs || hasDocs) && (!g.needsNoClasses || !hasClasses)
    )
    const text = options[Math.floor(stableFraction(`${date}|${period}`) * options.length)]!
    const useName = Boolean(name) && Boolean(text.named) && stableFraction(`${date}|${period}|nombre`) < NAME_SHARE
    return useName ? text.named!.replace("{nombre}", name!) : text.text
}
