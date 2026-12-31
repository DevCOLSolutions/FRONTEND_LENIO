import { issueText, type ReportCardIssue } from "@/lib/builderTemplate/report-card/course-report-cards"

/** Qué falta para que los boletines del curso estén completos, clase por clase. */
export function ReportCardIssues({ issues, isDraft }: { issues: ReportCardIssue[]; isDraft: boolean }) {
    if (issues.length === 0) return null
    return (
        <section className="overflow-hidden rounded-lg border border-border">
            <div className="border-b border-border bg-muted/40 px-4 py-3">
                <h2 className="text-sm font-medium text-foreground">{issues.length === 1 ? "Falta 1 clase por completar" : `Faltan ${issues.length} clases por completar`}</h2>
                {isDraft && <p className="text-xs text-muted-foreground">Mientras tanto, los boletines salen marcados como borrador y esas notas van en blanco.</p>}
            </div>
            <ul className="max-h-72 divide-y divide-border overflow-y-auto">
                {issues.map((issue) => {
                    const { title, detail } = issueText(issue)
                    return (
                        <li key={`${issue.reason}-${issue.subject}-${issue.teacher}`} className="px-4 py-2.5">
                            <p className="text-sm text-foreground">{title}</p>
                            <p className="text-xs text-muted-foreground">{detail}</p>
                        </li>
                    )
                })}
            </ul>
        </section>
    )
}
