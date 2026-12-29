"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { useAreaEvaluations } from "@/hooks/academic/use-area-evaluations"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { summary } from "@/lib/academic/area-evaluation"
import { AreaEvaluationDialog } from "./area-evaluation-dialog"

/** Cómo evalúa cada área en un año lectivo, y quién la dirige. */
export function AreaEvaluationList() {
    const isInstitutional = useIsInstitutionalWorkspace()
    const { years, activeYear, selectedYear } = useAcademicYears()
    const { data: members = [] } = useWorkspaceMembers()
    const [chosenYear, setChosenYear] = useState<string | null>(null)
    const [openArea, setOpenArea] = useState<string | null>(null)
    // Sin año elegido ni activo, el más próximo de los que están en planeación.
    const planned = years.filter((y) => y.status === "planning").sort((a, b) => a.startDate.localeCompare(b.startDate))
    const year = years.find((y) => y.id === chosenYear) ?? selectedYear ?? activeYear ?? planned[0] ?? years[0]
    const { data: areas, isLoading } = useAreaEvaluations(year?.id)

    if (!isInstitutional) return null
    if (!year || areas?.length === 0)
        return (
            <p className="rounded-lg border border-border p-6 text-center text-sm text-muted-foreground">
                {year ? "Agrega las áreas del colegio para definir cómo evalúa cada una." : "Crea un año lectivo para definir cómo evalúa cada área."}
            </p>
        )

    const editing = areas?.find((a) => a.areaId === openArea)

    return (
        <section className="space-y-3">
            <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-0.5">
                    <h3 className="text-sm font-medium">Cómo evalúa cada área</h3>
                    <p className="text-xs text-muted-foreground">Sus clases empiezan con los ejes y porcentajes que defina el área.</p>
                </div>
                {years.length > 1 ? (
                    <Select value={year.id} onValueChange={setChosenYear}>
                        <SelectTrigger className="w-44" aria-label="Año lectivo">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {years.map((y) => (
                                <SelectItem key={y.id} value={y.id}>
                                    Año lectivo {y.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                ) : (
                    <span className="text-xs text-muted-foreground">Año lectivo {year.name}</span>
                )}
            </div>

            {isLoading ? (
                <Skeleton className="h-32 w-full rounded-lg" />
            ) : (
                <ul className="divide-y divide-border rounded-lg border border-border">
                    {areas?.map((area) => {
                        const leader = members.find((m) => m.userId === area.leaderUserId)
                        const hasDecided = area.criteria.length > 0
                        return (
                            <li key={area.areaId} className="flex items-center gap-3 px-4 py-3">
                                <div className="min-w-0 flex-1 space-y-0.5">
                                    <p className="text-sm font-medium">
                                        {area.areaName}
                                        {leader && <span className="font-normal text-muted-foreground"> · Jefe de área: {leader.fullName || leader.email}</span>}
                                    </p>
                                    <p className="text-xs text-muted-foreground">
                                        {hasDecided ? summary(area.criteria) : "Aún no lo define: cada docente arma su planilla."}
                                        {hasDecided && area.teachersCanAdjust && " (los docentes pueden ajustarla)"}
                                    </p>
                                </div>
                                {area.canDecide && (
                                    <Button variant="outline" size="sm" className="shrink-0" aria-label={`${hasDecided ? "Editar" : "Definir"} cómo evalúa ${area.areaName}`} onClick={() => setOpenArea(area.areaId)}>
                                        {hasDecided ? "Editar" : "Definir"}
                                    </Button>
                                )}
                            </li>
                        )
                    })}
                </ul>
            )}

            {editing && <AreaEvaluationDialog key={editing.areaId} area={editing} year={{ id: year.id, name: year.name }} onClose={() => setOpenArea(null)} />}
        </section>
    )
}
