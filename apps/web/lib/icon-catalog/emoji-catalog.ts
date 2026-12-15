/**
 * Emojis disponibles para identificar una clase, agrupados por tema.
 * El ícono se guarda como un id estable (`emoji-1f4d0`) y no como el emoji en sí; el backend valida contra esta misma lista.
 */
export interface EmojiItem {
    /** Id estable que se guarda: `emoji-` + puntos de código en hexadecimal (sin el selector de variación). */
    id: string
    emoji: string
}

export interface EmojiCategory {
    id: string
    label: string
    items: EmojiItem[]
}

/** Id de un emoji: `emoji-` + sus puntos de código en hexadecimal, sin el selector de variación U+FE0F. */
export function emojiIconId(emoji: string): string {
    const codes = Array.from(emoji)
        .map((ch) => ch.codePointAt(0)!)
        .filter((code) => code !== 0xfe0f)
        .map((code) => code.toString(16))
    return `emoji-${codes.join("-")}`
}

function category(id: string, label: string, emojis: string): EmojiCategory {
    const seen = new Set<string>()
    const items: EmojiItem[] = []
    for (const emoji of emojis.split(/\s+/).filter(Boolean)) {
        const itemId = emojiIconId(emoji)
        if (seen.has(itemId)) continue
        seen.add(itemId)
        items.push({ id: itemId, emoji })
    }
    return { id, label, items }
}

export const EMOJI_CATEGORIES: EmojiCategory[] = [
    category("matematicas", "Matemáticas", "📐 🔢 🧮 📈"),
    category("ciencias-naturales", "Ciencias naturales", "🔬 🧬 🧪 🔭"),
    category("fisica", "Física", "⚛️ 💡 ⚡ 🧲"),
    category("biologia", "Biología y medioambiente", "🌱 🦋 🌳 🐢"),
    category("lenguaje", "Lenguaje y literatura", "📚 ✏️ 📖 📝"),
    category("idiomas", "Idiomas", "🌐 🇬🇧 🇫🇷 🇧🇷"),
    category("historia", "Historia y sociales", "🏛️ 📜 🏺 👑"),
    category("geografia", "Geografía", "🌎 🗺️ 🧭 🏔️"),
    category("arte", "Arte y dibujo", "🎨 🖌️ 🖼️ 🎭"),
    category("musica", "Música", "🎵 🎸 🎹 🥁"),
    category("tecnologia", "Tecnología e informática", "💻 🤖 🧠 📱"),
    category("educacion", "Educación", "🎓 🏫 🎒 📋"),
    category("deportes", "Deportes", "⚽ 🏀 🏊 🏃"),
    category("alimentacion", "Alimentación", "🍎 🥗 🍞 🥕"),
    category("emociones", "Emociones y convivencia", "😀 🤝 🥰 🤗"),
    category("astronomia", "Astronomía y espacio", "🪐 🚀 🌙 ⭐"),
    category("construccion", "Construcción y diseño", "🏗️ 🧱 🔨 🛠️"),
    category("transporte", "Transporte", "🚗 🚲 ✈️ 🚂"),
    category("valores", "Religión y valores", "🕊️ 🙏 ☮️ 🪷"),
]

/** Emoji por id, para dibujar el ícono guardado. */
export const EMOJI_BY_ID: ReadonlyMap<string, string> = new Map(
    EMOJI_CATEGORIES.flatMap((c) => c.items.map((item) => [item.id, item.emoji] as const))
)

/** Emoji que se propone cuando todavía no hay ninguna pista de la materia. */
export const DEFAULT_CLASS_ICON_ID = emojiIconId("📚")
