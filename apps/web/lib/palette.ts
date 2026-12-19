export const lenioPalette = [
    // Familia verde (identidad Lenio)
    { id: "sage", hex: "#3E8B76", text: "#FFFFFF", name: "Salvia" },
    { id: "forest", hex: "#1F5E4D", text: "#FFFFFF", name: "Bosque" },
    { id: "mint", hex: "#8FD8BE", text: "#1A1A1A", name: "Menta" },

    // Familia amarilla (identidad Lenio)
    { id: "amber", hex: "#FFB000", text: "#1A1A1A", name: "Ámbar" },
    { id: "sand", hex: "#FFD45C", text: "#1A1A1A", name: "Arena" },
    { id: "ochre", hex: "#E08A00", text: "#FFFFFF", name: "Ocre" },

    // Familia azul (identidad Lenio)
    { id: "navy", hex: "#163A59", text: "#FFFFFF", name: "Marino" },
    { id: "slate", hex: "#2E648E", text: "#FFFFFF", name: "Pizarra" },
    { id: "sky", hex: "#8AC8F3", text: "#1A1A1A", name: "Cielo" },

    // Complementarios
    { id: "clay", hex: "#E67A4B", text: "#FFFFFF", name: "Arcilla" },
    { id: "lavender", hex: "#8A74E6", text: "#FFFFFF", name: "Lavanda" },
    { id: "rose", hex: "#E06C84", text: "#FFFFFF", name: "Rosa" },
]
/** Color de un espacio de trabajo cuando no eligió ninguno: Salvia, el verde de la identidad de Lenio. */
export const DEFAULT_WORKSPACE_PALETTE_ID = "sage"

/**
 * Color con el que se pinta un espacio de trabajo. Los espacios sin color (guardados como "default" o vacíos) se ven en Salvia,
 * así ninguno queda en un gris sin identidad.
 */
export function resolveWorkspacePalette(paletteId: string | null | undefined) {
    return lenioPalette.find((c) => c.id === paletteId) ?? lenioPalette.find((c) => c.id === DEFAULT_WORKSPACE_PALETTE_ID)!
}
