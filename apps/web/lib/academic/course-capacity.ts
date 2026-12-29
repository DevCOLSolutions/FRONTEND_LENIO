/** El cupo de un curso para guardarlo. Vacío, cero o algo que no es un número significa «sin límite». */
export function toCourseCapacity(value: string | number | null | undefined): number | null {
    const seats = Math.trunc(Number(value ?? 0))
    return seats > 0 ? seats : null
}
