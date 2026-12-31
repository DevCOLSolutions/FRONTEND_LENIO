"use client"

import { useMemo } from "react"
import { PaperDialog } from "@/components/application/builderTemplates/builder/paper-dialog"
import { FillContext, type FillContextValue } from "@/components/application/builderTemplates/renderer/fill-context"
import { ReportCardContext } from "@/components/application/builderTemplates/renderer/report-card/report-card-context"
import TemplatePaper from "@/components/application/builderTemplates/renderer/template-paper"
import { reportCardDataOf, reportCardVariablesOf, type CourseReportCards, type StudentReportCard } from "@/lib/builderTemplate/report-card/course-report-cards"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { TemplateVersion } from "@/types/builderTemplate/template-version"

interface ReportCardsDialogProps {
    cards: CourseReportCards
    design: TemplateVersion
    /** Los boletines por mostrar; vacío deja la ventana cerrada. */
    students: StudentReportCard[]
    onClose: () => void
}

/** Los boletines en su papel, uno detrás de otro. Cada estudiante empieza en una hoja nueva. */
export function ReportCardsDialog({ cards, design, students, onClose }: ReportCardsDialogProps) {
    const count = students.length === 1 ? students[0]!.name : `${students.length} estudiantes`
    return (
        <PaperDialog
            isOpen={students.length > 0}
            onClose={onClose}
            title={`Boletines de ${cards.course} · ${cards.period}`}
            description={cards.isDraft ? `${count} · Borrador: faltan notas` : count}
        >
            {students.map((student) => <ReportCardPaper key={student.id} cards={cards} design={design} student={student} />)}
        </PaperDialog>
    )
}

function ReportCardPaper({ cards, design, student }: { cards: CourseReportCards; design: TemplateVersion; student: StudentReportCard }) {
    const workspace = useWorkspaceStore((s) => s.active)
    const data = useMemo(() => reportCardDataOf(cards, student), [cards, student])
    const fill = useMemo<FillContextValue>(
        () => ({ values: {}, setValue: () => {}, readOnly: true, variables: reportCardVariablesOf(cards, student, workspace, new Date().toLocaleDateString("es-CO")) }),
        [cards, student, workspace]
    )
    return (
        <ReportCardContext.Provider value={data}>
            <FillContext.Provider value={fill}>
                <TemplatePaper root={design.root} canvas={design.canvas} watermark={cards.isDraft ? "BORRADOR" : undefined} />
            </FillContext.Provider>
        </ReportCardContext.Provider>
    )
}
