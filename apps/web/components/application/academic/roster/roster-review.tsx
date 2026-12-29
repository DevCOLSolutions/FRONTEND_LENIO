"use client"

import { AlertCircle } from "lucide-react"
import { countStudents } from "@/lib/academic/student-roster"
import type { StudentRosterReview } from "@/types/student-roster"

/** Qué encontramos en el archivo: primero lo que hay que corregir; si no hay nada, qué entraría a cada curso. */
export function RosterReview({ review }: { review: StudentRosterReview }) {
    if (review.totalProblems > 0) {
        const hidden = review.totalProblems - review.problems.length
        return (
            <section className="space-y-2" aria-live="polite">
                <h3 className="flex items-center gap-2 text-sm font-medium text-foreground">
                    <AlertCircle className="size-4 shrink-0 text-destructive" />
                    {review.totalProblems === 1 ? "Hay 1 dato por corregir" : `Hay ${review.totalProblems} datos por corregir`}
                </h3>
                <p className="text-sm text-muted-foreground">Corrígelos en tu Excel, guárdalo y súbelo otra vez. Aún no hemos guardado nada.</p>
                <ul className="max-h-64 divide-y divide-border overflow-y-auto rounded-lg border border-border">
                    {review.problems.map((p, i) => (
                        <li key={i} className="flex flex-col gap-0.5 px-4 py-2.5 text-sm sm:flex-row sm:gap-3">
                            <span className="shrink-0 text-muted-foreground sm:w-36">{p.row ? `${p.sheet}, fila ${p.row}` : p.sheet}</span>
                            <span className="text-foreground">{p.message}</span>
                        </li>
                    ))}
                    {hidden > 0 && <li className="px-4 py-2.5 text-sm text-muted-foreground">Y {hidden} más. Los verás al corregir estos.</li>}
                </ul>
            </section>
        )
    }

    return (
        <section className="space-y-2" aria-live="polite">
            <h3 className="text-sm font-medium text-foreground">Todo está en orden</h3>
            <ul className="max-h-64 divide-y divide-border overflow-y-auto rounded-lg border border-border">
                {review.courses.map((c) => (
                    <li key={c.name} className="flex items-baseline justify-between gap-3 px-4 py-2.5 text-sm">
                        <span className="font-medium text-foreground">{c.name}</span>
                        <span className="text-right text-muted-foreground">
                            {[
                                c.new > 0 && (c.new === 1 ? "1 nuevo" : `${c.new} nuevos`),
                                c.known > 0 && `${countStudents(c.known)} que ya tenías`,
                                c.alreadyEnrolled > 0 && `${c.alreadyEnrolled} ya en el curso`,
                            ]
                                .filter(Boolean)
                                .join(" · ")}
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    )
}
