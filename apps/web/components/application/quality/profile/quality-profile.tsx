"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { useQualityProfile } from "@/hooks/quality/use-quality-profile"
import { useQualityYearRule } from "@/hooks/quality/use-quality-year-rule"
import { getApiErrorMessage } from "@/lib/api/translator"
import { YEAR_GROUPING_LABEL } from "@/lib/quality"
import { PROFILE_SECTIONS } from "@/lib/quality-profile"
import type { QualityPerson, QualityProcess } from "@/types/quality"
import type { QualityProfileSection } from "@/types/quality-profile"
import { Datum } from "../quality-process-summary"
import { QualityProfileList } from "./quality-profile-list"
import { QualitySectionDialog } from "./quality-section-dialog"

interface ProfileProps {
    process: QualityProcess
    manages: boolean
    canEdit: boolean
    onSelect: (publicId: string) => void
}

const personText = (person: QualityPerson | null) => person && `${person.name}${person.isMember ? "" : " (ya no está en el espacio)"}`

/** La ficha: qué busca el proceso, qué contiene, cómo se desarrolla y qué necesita. */
export function QualityProfile({ process, manages, canEdit, onSelect }: ProfileProps) {
    const isGroup = process.kind === "Group"
    const { data: processes = [] } = useQualityProcesses(false)
    const yearRule = useQualityYearRule(manages)
    const children = processes.filter((p) => p.parentPublicId === process.publicId)

    return (
        <div className="@container space-y-6">
            <section className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">Información</h3>
                <dl className="grid gap-4 @md:grid-cols-2">
                    <Datum label="Objetivo" className="@md:col-span-2">
                        {process.objective || "Sin definir"}
                    </Datum>
                    {!isGroup && (
                        <Datum label="Alcance" className="@md:col-span-2">
                            {process.scope || "Sin definir"}
                        </Datum>
                    )}
                    <Datum label="Responsable">{personText(process.responsible) ?? "Sin asignar"}</Datum>
                    {manages && (
                        <Datum label="Quién aprueba">
                            {personText(process.approver) ?? (isGroup ? "Quien administra la calidad" : "El del nivel de arriba o quien administra la calidad")}
                        </Datum>
                    )}
                    {manages && process.yearGrouping && yearRule.data?.yearGrouping === null && <Datum label="Sus registros se agrupan por">{YEAR_GROUPING_LABEL[process.yearGrouping]}</Datum>}
                </dl>
            </section>
            {children.length > 0 && (
                <section className="space-y-2">
                    <h3 className="text-sm font-medium text-foreground">{isGroup ? "Procesos" : "Subprocesos"}</h3>
                    <div className="flex flex-wrap gap-2">
                        {children.map((child) => (
                            <Button key={child.publicId} variant="outline" size="sm" className="h-auto min-h-7 whitespace-normal" onClick={() => onSelect(child.publicId)}>
                                {child.name}
                            </Button>
                        ))}
                    </div>
                </section>
            )}
            {!isGroup && <ProfileSections processId={process.publicId} canEdit={canEdit} manages={manages} onSelect={onSelect} />}
        </div>
    )
}

function ProfileSections({ processId, canEdit, manages, onSelect }: Omit<ProfileProps, "process"> & { processId: string }) {
    const profile = useQualityProfile(processId)
    const [editing, setEditing] = useState<QualityProfileSection | null>(null)

    if (profile.isError) return <ErrorState description={getApiErrorMessage(profile.error)} onRetry={() => profile.refetch()} />
    if (!profile.data) return <Skeleton className="h-48 w-full rounded-lg" />
    const { data } = profile

    const block = (title: string, sections: QualityProfileSection[], columns: string) => {
        // A quien solo consulta no le mostramos partes vacías
        const shown = sections.filter((section) => manages || data[PROFILE_SECTIONS[section].key].length > 0)
        if (shown.length === 0) return null
        return (
            <section className="space-y-3">
                <h3 className="text-sm font-medium text-foreground">{title}</h3>
                <div className={`grid gap-3 ${columns}`}>
                    {shown.map((section) => (
                        <QualityProfileList
                            key={section}
                            section={section}
                            items={data[PROFILE_SECTIONS[section].key]}
                            manages={manages}
                            onSelect={onSelect}
                            onEdit={canEdit ? () => setEditing(section) : undefined}
                        />
                    ))}
                </div>
            </section>
        )
    }

    return (
        <>
            {block("Desarrollo del proceso", ["Input", "Activity", "Output"], "@2xl:grid-cols-3")}
            {block("Qué necesita y qué debe cumplir", ["Resource", "Requirement"], "@md:grid-cols-2")}
            {editing && (
                <QualitySectionDialog section={editing} processId={processId} items={data[PROFILE_SECTIONS[editing].key]} onClose={() => setEditing(null)} />
            )}
        </>
    )
}
