import { Printer } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { formatScore } from "@/lib/builderTemplate/report-card/report-card-rows"
import type { CourseReportCards, StudentReportCard } from "@/lib/builderTemplate/report-card/course-report-cards"

interface ReportCardStudentsProps {
    cards: CourseReportCards
    /** Sin un diseño cargado todavía no se pueden ver. */
    disabled: boolean
    onOpen: (students: StudentReportCard[]) => void
}

/** Los estudiantes del curso, con su boletín a un clic. */
export function ReportCardStudents({ cards, disabled, onOpen }: ReportCardStudentsProps) {
    const { students } = cards
    return (
        <section className="overflow-hidden rounded-lg border border-border">
            <div className="flex flex-col gap-3 border-b border-border bg-muted/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-2">
                    <h2 className="text-sm font-medium text-foreground">{students.length === 1 ? "1 estudiante" : `${students.length} estudiantes`}</h2>
                    <Badge variant={cards.isDraft ? "warning" : "success"}>{cards.isDraft ? "Borrador" : "Listos"}</Badge>
                </div>
                <Button size="sm" disabled={disabled} onClick={() => onOpen(students)}>
                    <Printer className="size-4" />
                    Ver e imprimir todos
                </Button>
            </div>
            <ul className="divide-y divide-border">
                {students.map((student) => (
                    <li key={student.id} className="flex items-center justify-between gap-3 px-4 py-2">
                        <span className="min-w-0 truncate text-sm text-foreground">{student.name}</span>
                        <span className="flex shrink-0 items-center gap-3">
                            <span className="text-xs text-muted-foreground">Promedio {formatScore(student.average, cards.decimals)}</span>
                            <Button variant="outline" size="sm" disabled={disabled} onClick={() => onOpen([student])} aria-label={`Ver el boletín de ${student.name}`}>Ver</Button>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    )
}
