/** Tamaño de texto (pt) de todos los bloques mientras la persona no lo cambie. */
export const DEFAULT_BLOCK_FONT_SIZE = 12

/**
 * Los puntos del documento se muestran un poco más pequeños que los puntos CSS literales: la tipografía de Lenio (Inter)
 * es ancha y con x-height alta, y a tamaño literal un "12" se ve mucho más grande que un 12 de un procesador de texto.
 * Con este factor, 12 pt equivalen al texto base de la app (14 px). Todo el documento, la vista previa y el llenado usan
 * esta misma función.
 */
export const PT_DISPLAY_SCALE = 0.875

export function fontSizeCss(pt: number): string {
    return `${+(pt * PT_DISPLAY_SCALE).toFixed(2)}pt`
}
