import { ChevronDown } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@workspace/ui/components/collapsible"
import { RecoveredMark } from "@/components/application/classes/details/evaluations/recovered-mark"
import { subjectsToRecover, yearSummary, type YearArea, type YearStudent, type YearSubject } from "@/lib/academic/year-closing"
import { formatScore } from "@/lib/builderTemplate/report-card/report-card-rows"

/** Los estudiantes de un curso con el resumen de su año. Al abrir uno, sus definitivas por área. */
export function YearStudents({ students, decimals }: { students: YearStudent[]; decimals: number }) {
    return (
        <section className="overflow-hidden rounded-lg border border-border">
            <h2 className="border-b border-border bg-muted/40 px-4 py-3 text-sm font-medium text-foreground">{students.length === 1 ? "1 estudiante" : `${students.length} estudiantes`}</h2>
            <ul className="divide-y divide-border">
                {students.map((student) => <StudentItem key={student.id} student={student} decimals={decimals} />)}
            </ul>
        </section>
    )
}

function StudentItem({ student, decimals }: { student: YearStudent; decimals: number }) {
    const summary = yearSummary(student)
    const pending = subjectsToRecover(student)
    return (
        <li>
            <Collapsible>
                <CollapsibleTrigger className="group flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-muted/40">
                    <span className="min-w-0">
                        <span className="block truncate text-sm text-foreground">{student.name}</span>
                        {pending.length > 0 && (
                            <span className="block text-xs text-muted-foreground">Por recuperar: {pending.map((s) => `${s.name} ${formatScore(s.score, decimals)}`).join(", ")}</span>
                        )}
                    </span>
                    <span className="flex shrink-0 items-center gap-2">
                        <Badge variant={summary.variant}>{summary.text}</Badge>
                        <ChevronDown className="size-4 text-muted-foreground transition-transform group-data-[state=open]:rotate-180" />
                    </span>
                </CollapsibleTrigger>
                <CollapsibleContent className="border-t border-border bg-muted/20 px-4 py-3">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="text-xs text-muted-foreground [&>th]:pb-1 [&>th]:pr-3 [&>th]:font-medium">
                                <th className="text-left">Área</th>
                                <th className="text-center">Definitiva</th>
                                <th className="text-center">Desempeño</th>
                            </tr>
                        </thead>
                        <tbody>{student.areas.map((area) => <AreaRows key={area.name} area={area} decimals={decimals} />)}</tbody>
                    </table>
                </CollapsibleContent>
            </Collapsible>
        </li>
    )
}

/** El área y, si tiene varias, sus asignaturas debajo. */
function AreaRows({ area, decimals }: { area: YearArea; decimals: number }) {
    const isSingle = area.subjects.length === 1
    return (
        <>
            <tr className="border-t border-border">
                <td className="py-1.5 text-foreground">{area.name}</td>
                <Score grade={area} recovery={isSingle ? area.subjects[0]!.recovery : null} decimals={decimals} />
                <td className="py-1.5 text-center text-muted-foreground">{area.level ?? "—"}</td>
            </tr>
            {!isSingle && area.subjects.map((subject) => (
                <tr key={subject.name}>
                    <td className="py-1 pl-4 text-xs text-muted-foreground">{subject.name}</td>
                    <Score grade={subject} recovery={subject.recovery} decimals={decimals} />
                    <td />
                </tr>
            ))}
        </>
    )
}

function Score({ grade, recovery, decimals }: { grade: { score: number | null; passing: boolean | null }; recovery: YearSubject["recovery"]; decimals: number }) {
    return (
        <td className={`py-1 text-center ${grade.passing === false ? "font-medium text-destructive" : "text-foreground"}`}>
            {formatScore(grade.score, decimals)}
            {grade.score !== null && <RecoveredMark recovery={recovery} finalGrade={grade.score} decimals={decimals} />}
        </td>
    )
}
