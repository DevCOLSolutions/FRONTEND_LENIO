/** El docente solo dice desde qué nota empieza cada nivel; el resto de la escala se calcula. */

export const scaleStep = (decimals: number) => 1 / 10 ** decimals

/** Hasta dónde llega cada nivel: un paso antes de donde empieza el siguiente; el último, hasta la nota máxima. */
export function levelTops(froms: number[], max: number, decimals: number): number[] {
    return froms.map((_, i) => {
        const next = froms[i + 1]
        return next === undefined ? max : Number((next - scaleStep(decimals)).toFixed(decimals))
    })
}

/** La nota aprobatoria es donde empieza el primer nivel que aprueba. */
export function passingFrom(froms: number[], passes: boolean[]): number | undefined {
    const i = passes.findIndex(Boolean)
    return i === -1 ? undefined : froms[i]
}

/** Cada nivel debe empezar por encima del anterior y dentro de la escala. */
export function levelsInOrder(froms: number[], max: number): boolean {
    return froms.every((from, i) => !Number.isNaN(from) && from <= max && (i === 0 || from > froms[i - 1]!))
}
