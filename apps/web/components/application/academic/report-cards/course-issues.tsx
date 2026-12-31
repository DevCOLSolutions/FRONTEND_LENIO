/** Qué falta en un curso para tener las notas completas, clase por clase. */
export function CourseIssues({ issues, note }: { issues: { title: string; detail: string }[]; note?: string }) {
    if (issues.length === 0) return null
    return (
        <section className="overflow-hidden rounded-lg border border-border">
            <div className="border-b border-border bg-muted/40 px-4 py-3">
                <h2 className="text-sm font-medium text-foreground">{issues.length === 1 ? "Falta 1 clase por completar" : `Faltan ${issues.length} clases por completar`}</h2>
                {note && <p className="text-xs text-muted-foreground">{note}</p>}
            </div>
            <ul className="max-h-72 divide-y divide-border overflow-y-auto">
                {issues.map(({ title, detail }) => (
                    <li key={`${title}-${detail}`} className="px-4 py-2.5">
                        <p className="text-sm text-foreground">{title}</p>
                        <p className="text-xs text-muted-foreground">{detail}</p>
                    </li>
                ))}
            </ul>
        </section>
    )
}
