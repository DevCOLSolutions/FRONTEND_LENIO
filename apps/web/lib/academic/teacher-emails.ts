const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/
const PERSONAL = /@(gmail|hotmail|outlook|live|yahoo|icloud|msn|protonmail)\./i

export interface TeacherEmails {
    valid: string[]
    /** Lo que parece un correo mal escrito. */
    invalid: string[]
    /** Cuáles no son del colegio. Sirven igual. */
    personal: string[]
}

/** Lee correos pegados de cualquier parte: uno por línea, separados por comas o como «Ana Ruiz <ana@colegio.edu.co>». */
export function readTeacherEmails(text: string): TeacherEmails {
    // De «Ana Ruiz <ana@…>» solo interesa lo que está entre los signos.
    const pieces = text
        .replace(/[^,;\n<]*<([^>\n]*)>/g, " $1 ")
        .split(/[\s,;]+/)
        .map((p) => p.replace(/^["'(]+|["').:]+$/g, "").toLowerCase())
        .filter(Boolean)
    const unique = [...new Set(pieces)]
    const valid = unique.filter((p) => EMAIL.test(p))
    return {
        valid,
        invalid: unique.filter((p) => !EMAIL.test(p)),
        personal: valid.filter((p) => PERSONAL.test(p)),
    }
}
