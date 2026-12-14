import { lenioPalette } from "@/lib/palette"
import type { GradebookCellEntry } from "@/types/gradebook"

export const defaultPaletteOrder = ["sage", "navy", "forest", "lavender", "clay", "slate", "rose", "sky", "ochre", "mint", "amber", "sand"]

// Dimensiones fijas base para la planilla
export const STUDENT_COL_WIDTH = 232
/** En contenedores angostos (móvil) la columna de estudiantes se reduce para dejar ver las notas */
export const STUDENT_COL_COMPACT_WIDTH = 128
export const NARROW_CONTAINER_PX = 560
export const EMPTY_GRADES = new Map<string, GradebookCellEntry>()
export const EMPTY_SUMMARIES = new Map<string, number | null>()
export const SUMMARY_COL_WIDTH = 72
export const MIN_ACTIVITY_COL_WIDTH = 104
export const MIN_EMPTY_GROUP_WIDTH = 120
export const DEFINITIVE_COL_WIDTH = 80

export function getAccessibleTextColor(colorHex?: string | null): string {
    if (!colorHex) return "#FFFFFF"
    const matched = lenioPalette.find((p) => p.hex.toLowerCase() === colorHex.toLowerCase())
    if (matched) return matched.text

    const clean = colorHex.replace("#", "")
    if (clean.length === 6) {
        const r = parseInt(clean.substring(0, 2), 16)
        const g = parseInt(clean.substring(2, 4), 16)
        const b = parseInt(clean.substring(4, 6), 16)
        const yiq = (r * 299 + g * 587 + b * 114) / 1000
        return yiq >= 150 ? "#1A1A1A" : "#FFFFFF"
    }
    return "#FFFFFF"
}

export const DEFAULT_PALETTE_HEX = lenioPalette[0]?.hex || "#3E8B76"

export function getNodeColorTheme(colorHex?: string | null) {
    const hex = colorHex || DEFAULT_PALETTE_HEX
    const textColor = getAccessibleTextColor(hex)
    return {
        hex,
        textColor,
        headerBgStyle: { backgroundColor: `${hex}1a` },
        columnBgStyle: { backgroundColor: `${hex}0c` },
        footerBgStyle: { backgroundColor: `${hex}22` },
        textStyle: { color: hex },
        badgeStyle: { backgroundColor: `${hex}20`, color: hex, borderColor: `${hex}40` },
        solidBadgeStyle: { backgroundColor: hex, color: textColor },
        borderStyle: {},
        accentBarStyle: { backgroundColor: hex },
        headerBarStyle: { boxShadow: `inset 0 3px 0 ${hex}` },
    }
}

/** Alto base de una fila de estudiante (h-9). El alto real se mide en pantalla; esto solo es el valor inicial. */
export const ROW_HEIGHT = 36
/** Filas extra que se pintan arriba y abajo de lo visible para que el scroll no muestre huecos */
export const ROW_OVERSCAN = 6
/** Desde cuántos estudiantes se pintan solo las filas visibles. Con menos, se pintan todas. */
export const VIRTUALIZE_MIN_ROWS = 60
