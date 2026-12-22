interface RawStudent {
    id?: string
    studentId?: string
    publicId?: string
    studentPublicId?: string
    finalGrade?: number | null
}

/** Ids de quienes tienen una nota mayor que cero en cualquiera de las respuestas (una por periodo). */
export function studentIdsWithGrades(responses: unknown[]): Set<string> {
    const ids = new Set<string>()
    for (const response of responses) {
        const body = response as { data?: RawStudent[]; items?: RawStudent[] } | RawStudent[] | undefined
        const list = Array.isArray(body) ? body : (body?.data ?? body?.items ?? [])
        for (const student of list) {
            if (!(Number(student.finalGrade) > 0)) continue
            for (const id of [student.id, student.studentId, student.publicId, student.studentPublicId]) {
                if (id) ids.add(id)
            }
        }
    }
    return ids
}
