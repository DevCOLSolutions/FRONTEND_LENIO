export interface RosterCourseSummary {
    name: string
    new: number
    /** Ya son estudiantes del colegio: solo los matriculamos. */
    known: number
    alreadyEnrolled: number
}

export interface RosterProblem {
    sheet: string
    row: number | null
    message: string
}

export interface StudentRosterReview {
    courses: RosterCourseSummary[]
    /** Los primeros. `totalProblems` dice cuántos son. */
    problems: RosterProblem[]
    totalProblems: number
}

export interface StudentRosterResult {
    created: number
    enrolled: number
    alreadyEnrolled: number
}
