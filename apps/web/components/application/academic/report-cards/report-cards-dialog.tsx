"use client"

import { useMemo } from "react"
import { PaperDialog } from "@/components/application/builderTemplates/builder/paper-dialog"
import { FillContext, type FillContextValue } from "@/components/application/builderTemplates/renderer/fill-context"
import { ReportCardContext } from "@/components/application/builderTemplates/renderer/report-card/report-card-context"
import TemplatePaper from "@/components/application/builderTemplates/renderer/template-paper"
import { reportCardDataOf, reportCardVariablesOf } from "@/lib/builderTemplate/report-card/course-report-cards"
import type { ReportCardSheet } from "@/lib/builderTemplate/report-card/issued-report-cards"

interface ReportCardsDialogProps {
    title: string
    /** Los boletines por mostrar; vacío deja la ventana cerrada. */
    sheets: ReportCardSheet[]
    onClose: () => void
}

/** Los boletines en su papel, uno detrás de otro. Cada estudiante empieza en una hoja nueva. */
export function ReportCardsDialog({ title, sheets, onClose }: ReportCardsDialogProps) {
    const count = sheets.length === 1 ? sheets[0]!.student.name : `${sheets.length} estudiantes`
    return (
        <PaperDialog isOpen={sheets.length > 0} onClose={onClose} title={title} description={`${count} · ${sheets[0]?.isDraft ? "Borrador" : "Oficial"}`}>
            {sheets.map((sheet) => <ReportCardPaper key={sheet.key} sheet={sheet} />)}
        </PaperDialog>
    )
}

function ReportCardPaper({ sheet }: { sheet: ReportCardSheet }) {
    const { header, student, school, date } = sheet
    const data = useMemo(() => reportCardDataOf(header, student), [header, student])
    const fill = useMemo<FillContextValue>(
        () => ({ values: {}, setValue: () => {}, readOnly: true, variables: reportCardVariablesOf(header, student, school, date) }),
        [header, student, school, date]
    )
    return (
        <ReportCardContext.Provider value={data}>
            <FillContext.Provider value={fill}>
                <TemplatePaper root={sheet.root} canvas={sheet.canvas} watermark={sheet.isDraft ? "BORRADOR" : undefined} />
            </FillContext.Provider>
        </ReportCardContext.Provider>
    )
}
