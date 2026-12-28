"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import type { QualityProcessTab } from "@/hooks/quality/use-quality-selection"
import type { QualityProcess } from "@/types/quality"
import { QualityProfile } from "./profile/quality-profile"
import { QualityHistory } from "./quality-history"
import { QualityProcessDocuments } from "./quality-process-documents"
import { QualityProcessSummary } from "./quality-process-summary"
import { QualityProcessRecords } from "./records/quality-process-records"

interface PanelProps {
    process: QualityProcess
    tab: QualityProcessTab
    onTabChange: (tab: QualityProcessTab) => void
    onSelect: (publicId: string) => void
    /** Administra la calidad: ve también cómo está configurado y sus cambios. */
    manages?: boolean
    canEdit?: boolean
    actions?: React.ReactNode
}

/** El proceso elegido: su ficha, sus documentos y sus registros. Lo comparten el panel de control y la vista de los miembros. */
export function QualityProcessPanel({ process, tab, onTabChange, onSelect, manages = false, canEdit = false, actions }: PanelProps) {
    const editable = canEdit && !process.isRetired
    return (
        <section className="space-y-5 rounded-lg border border-border bg-card p-6">
            <QualityProcessSummary process={process} actions={actions} />
            <Tabs value={tab === "history" && !manages ? "documents" : tab} onValueChange={(value) => onTabChange(value as QualityProcessTab)}>
                <TabsList>
                    <TabsTrigger value="profile">Ficha</TabsTrigger>
                    <TabsTrigger value="documents">Documentos</TabsTrigger>
                    <TabsTrigger value="records">Registros</TabsTrigger>
                    {manages && <TabsTrigger value="history">Cambios</TabsTrigger>}
                </TabsList>
                <TabsContent value="profile" className="pt-3">
                    <QualityProfile process={process} manages={manages} canEdit={editable} onSelect={onSelect} />
                </TabsContent>
                <TabsContent value="documents" className="pt-3">
                    <QualityProcessDocuments processId={process.publicId} canEdit={editable && process.kind !== "Group"} />
                </TabsContent>
                <TabsContent value="records" className="pt-3">
                    <QualityProcessRecords key={process.publicId} processId={process.publicId} />
                </TabsContent>
                {manages && (
                    <TabsContent value="history" className="pt-3">
                        <QualityHistory processId={process.publicId} />
                    </TabsContent>
                )}
            </Tabs>
        </section>
    )
}
