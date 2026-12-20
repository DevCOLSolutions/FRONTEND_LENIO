import { lenioPalette } from "@/lib/palette"
import { SUGGESTION_EMOJIS } from "@/lib/icon-catalog/emoji-suggest"
import { emojiIconId } from "@/lib/icon-catalog/emoji-catalog"

function pick<T>(items: readonly T[]): T {
    return items[Math.floor(Math.random() * items.length)] as T
}

/** Un color de la paleta de Lenio al azar. */
export function randomClassColorId(): string {
    return pick(lenioPalette).id
}

/** Un color y un ícono al azar: es el punto de partida del estilo de una clase nueva, que el docente puede cambiar. */
export function randomClassStyle(): { paletteId: string; iconId: string } {
    return { paletteId: randomClassColorId(), iconId: emojiIconId(pick(SUGGESTION_EMOJIS)) }
}
