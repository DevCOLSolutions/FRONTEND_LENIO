"use client"

import { useMemo, useState } from "react"
import { FileCheck2, Printer } from "lucide-react"
import { sileo } from "sileo"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useIssueReportCards } from "@/hooks/academic/use-report-cards"
import { getApiErrorMessage } from "@/lib/api/translator"
import { reportCardRows, type IssuedReportCard } from "@/lib/builderTemplate/report-card/issued-report-cards"
import type { CourseReportCards, StudentReportCard } from "@/lib/builderTemplate/report-card/course-report-cards"
import { ReportCardStudentRow } from "./report-card-row"

interface ReportCardStudentsProps {
    cards: CourseReportCards
    courseId: string
    period: number
    design: { id: string; name: string }
    /** Sin un diseño cargado todavía no se pueden ver los borradores. */
    canPreview: boolean
    onPreview: (students: StudentReportCard[]) => void
    onOpenIssued: (cards: IssuedReportCard[]) => void
}

const countStudents = (n: number) => (n === 1 ? "1 estudiante" : `${n} estudiantes`)

/** Los estudiantes del curso: se revisan los borradores, se generan los oficiales y se imprimen. */
export function ReportCardStudents({ cards, courseId, period, design, canPreview, onPreview, onOpenIssued }: ReportCardStudentsProps) {
    const { students, issued, isDraft } = cards
    const [isConfirming, setIsConfirming] = useState(false)
    const issue = useIssueReportCards(courseId, period)
    const rows = useMemo(() => reportCardRows(cards), [cards])
    const latest = rows.flatMap((r) => (r.hasLeft ? [] : r.versions.slice(0, 1)))
    const pending = students.filter((s) => issued.pending.includes(s.id))
    const isUpToDate = !isDraft && pending.length === 0
    const toIssue = isUpToDate ? students.length : pending.length

    const handleIssue = async () => {
        try {
            const count = await issue.mutateAsync({ designId: design.id, everyone: isUpToDate })
            sileo.success({ title: count === 1 ? "Generamos 1 boletín oficial" : `Generamos ${count} boletines oficiales`, description: "Quedaron guardados tal como están hoy." })
        } catch (err) {
            sileo.error({ title: "No pudimos generar los boletines", description: getApiErrorMessage(err) })
        } finally {
            setIsConfirming(false)
        }
    }

    return (
        <section className="overflow-hidden rounded-lg border border-border">
            <div className="flex flex-col gap-3 border-b border-border bg-muted/40 px-4 py-3 md:flex-row md:items-center md:justify-between">
                <div className="flex items-center gap-2">
                    <h2 className="whitespace-nowrap text-sm font-medium text-foreground">{countStudents(students.length)}</h2>
                    <Badge variant={isDraft || !isUpToDate ? "warning" : "success"}>{isDraft ? "Borrador" : isUpToDate ? "Oficiales al día" : `${pending.length} por generar`}</Badge>
                </div>
                <div className="flex flex-wrap gap-2">
                    {!isUpToDate && (
                        <Button variant="outline" size="sm" disabled={!canPreview} onClick={() => onPreview(isDraft ? students : pending)}>Ver borradores</Button>
                    )}
                    {!isDraft && (
                        <Button variant={isUpToDate ? "outline" : "default"} size="sm" onClick={() => setIsConfirming(true)}>
                            <FileCheck2 className="size-4" />
                            {isUpToDate ? "Volver a generar" : "Generar oficiales"}
                        </Button>
                    )}
                    {latest.length > 0 && (
                        <Button variant={isUpToDate ? "default" : "outline"} size="sm" onClick={() => onOpenIssued(latest)}>
                            <Printer className="size-4" />
                            Imprimir oficiales
                        </Button>
                    )}
                </div>
            </div>
            <ul className="divide-y divide-border">
                {rows.map((row) => (
                    <ReportCardStudentRow key={row.student.id} row={row} issued={issued} decimals={cards.decimals} canPreview={canPreview} onPreview={onPreview} onOpenIssued={onOpenIssued} />
                ))}
            </ul>
            <ConfirmDialog
                open={isConfirming}
                onOpenChange={setIsConfirming}
                tag="Boletines oficiales"
                title={`¿Generar los boletines de ${countStudents(toIssue)}?`}
                description={
                    <>
                        Los guardamos tal como están hoy, con el diseño «{design.name}». {latest.length > 0 && "Los que ya generaste se conservan como versiones anteriores. "}
                        {cards.issues.length > 0 && "Hay estudiantes sin nota en alguna asignatura: esa nota sale en blanco. "}
                        Si después corriges una nota, este boletín no cambia: generas otra versión.
                    </>
                }
                confirmLabel="Generar"
                isPending={issue.isPending}
                onConfirm={handleIssue}
            />
        </section>
    )
}
