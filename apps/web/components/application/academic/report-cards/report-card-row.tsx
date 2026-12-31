import { ChevronDown } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { versionLabel, type IssuedReportCard, type IssuedReportCards, type ReportCardRow } from "@/lib/builderTemplate/report-card/issued-report-cards"
import { formatScore } from "@/lib/builderTemplate/report-card/report-card-rows"
import type { StudentReportCard } from "@/lib/builderTemplate/report-card/course-report-cards"

interface ReportCardStudentRowProps {
    row: ReportCardRow
    issued: IssuedReportCards
    decimals: number
    canPreview: boolean
    onPreview: (students: StudentReportCard[]) => void
    onOpenIssued: (cards: IssuedReportCard[]) => void
}

/** Un estudiante: su último oficial a un clic, y los anteriores en un menú. */
export function ReportCardStudentRow({ row, issued, decimals, canPreview, onPreview, onOpenIssued }: ReportCardStudentRowProps) {
    const { student, versions, hasChanged, hasLeft } = row
    const latest = versions[0]
    const note = hasChanged ? "Sus datos cambiaron después de generarlo" : hasLeft ? "Ya no está en el curso" : null
    return (
        <li className="flex items-center justify-between gap-3 px-4 py-2">
            <div className="min-w-0">
                <p className="truncate text-sm text-foreground">{student.name}</p>
                {latest && <p className="truncate text-xs text-muted-foreground">{versionLabel(issued, latest)}</p>}
                {note && <p className="text-xs text-warning">{note}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
                <span className="hidden text-xs text-muted-foreground sm:inline">Promedio {formatScore((latest?.student ?? student).average, decimals)}</span>
                {(versions.length > 1 || hasChanged) && (
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" aria-label={`Versiones del boletín de ${student.name}`}>Versiones<ChevronDown className="size-4" /></Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-auto">
                            {hasChanged && <DropdownMenuItem disabled={!canPreview} onSelect={() => onPreview([student])}>Con los datos de hoy (borrador)</DropdownMenuItem>}
                            {versions.map((v) => <DropdownMenuItem key={v.id} onSelect={() => onOpenIssued([v])}>{versionLabel(issued, v)}</DropdownMenuItem>)}
                        </DropdownMenuContent>
                    </DropdownMenu>
                )}
                <Button
                    variant="outline"
                    size="sm"
                    disabled={!latest && !canPreview}
                    onClick={() => (latest ? onOpenIssued([latest]) : onPreview([student]))}
                    aria-label={`Ver el boletín de ${student.name}`}
                >
                    Ver
                </Button>
            </div>
        </li>
    )
}
