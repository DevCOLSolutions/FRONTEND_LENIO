"use client"

import { createContext, useContext } from "react"
import { EXAMPLE_REPORT_CARD } from "@/lib/builderTemplate/report-card/example-report-card"
import type { ReportCardData } from "@/lib/builderTemplate/report-card/report-card-data"

/** Las notas del estudiante que se está mostrando. Sin él, el boletín se dibuja con el estudiante de ejemplo. */
export const ReportCardContext = createContext<ReportCardData | null>(null)

export function useReportCard(): { data: ReportCardData; isExample: boolean } {
    const data = useContext(ReportCardContext)
    return { data: data ?? EXAMPLE_REPORT_CARD, isExample: data === null }
}
