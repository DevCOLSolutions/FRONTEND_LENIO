import { normalizeText } from "@/lib/normalizeText"
import { emojiIconId } from "./emoji-catalog"

/** Pistas del nombre de la materia o de la clase → emoji que la representa. El orden importa: gana la primera que coincida. */
const RULES: Array<[RegExp, string]> = [
    [/educacion fisica|deporte|recreacion|gimnasia|futbol|baloncesto|natacion|atletismo/, "⚽"],
    [/matemat|algebra|geometr|trigonom|calculo|aritmet|estadist/, "📐"],
    [/fisica/, "⚛️"],
    [/quimic/, "🧪"],
    [/biolog|ecolog|zoolog|botanic/, "🧬"],
    [/ambient|sostenib/, "🌱"],
    [/ingles|english|idioma|frances|aleman|italiano|portugues|mandarin|lengua extranjera/, "🌐"],
    [/lengua|castellano|espanol|literatur|lectura|escritura|comunicacion|ortograf/, "📚"],
    [/historia|social|civic|constitucion|politic|democracia|etnoeduc/, "🏛️"],
    [/geograf|cartograf/, "🌎"],
    [/arte|dibujo|plastica|artistic|pintura|diseno/, "🎨"],
    [/musica|coro|banda|canto|instrumento/, "🎵"],
    [/teatro|drama|danza|baile/, "🎭"],
    [/tecnolog|informatica|sistemas|computa|program|robotic|ofimatica/, "💻"],
    [/religion|etica|valores|moral|catedra de la paz|convivencia/, "🕊️"],
    [/filosof|logica|pensamiento/, "🧠"],
    [/econom|emprendimiento|financ|contab|comercio/, "📈"],
    [/astronom|espacio|cosmos/, "🪐"],
    [/cocina|gastronom|nutric|alimento/, "🍎"],
    [/natural|ciencia|laboratorio/, "🔬"],
]

/** Emojis que el sugeridor puede proponer; todos deben existir en el catálogo. */
export const SUGGESTION_EMOJIS = [...new Set(RULES.map(([, emoji]) => emoji))]

/** Id del emoji que mejor representa una materia o clase según su nombre, o `null` si no hay pista clara. */
export function suggestClassEmojiId(text: string | null | undefined): string | null {
    const normalized = normalizeText(text ?? "")
    if (!normalized.trim()) return null
    const match = RULES.find(([pattern]) => pattern.test(normalized))
    return match ? emojiIconId(match[1]) : null
}
