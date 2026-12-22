import { lenioPalette } from "@/lib/palette"

/**
 * Color por defecto de un estudiante sin foto, tomado de la paleta de Lenio. Se reparte según el nombre, así cada quien
 * tiene el suyo y es el mismo en todas las pantallas y en cada visita.
 */
export function studentColor(firstName?: string | null, lastName?: string | null) {
    const key = `${firstName ?? ""} ${lastName ?? ""}`.trim().toUpperCase()
    let hash = 0
    for (let i = 0; i < key.length; i++) hash = (Math.imul(hash, 31) + key.charCodeAt(i)) >>> 0
    const { hex } = lenioPalette[hash % lenioPalette.length]!
    // Suave: el color apenas tiñe el fondo y las iniciales lo llevan mezclado con el texto, así se lee en claro y oscuro
    return {
        backgroundColor: `color-mix(in srgb, ${hex} 18%, var(--background))`,
        color: `color-mix(in srgb, ${hex} 55%, var(--foreground))`,
    }
}
