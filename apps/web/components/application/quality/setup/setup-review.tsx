"use client"

import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { YEAR_GROUPING_LABEL } from "@/lib/quality"
import { countProcesses } from "@/lib/quality-setup"
import type { QualitySetupGroup } from "@/types/quality"
import type { SetupPeopleValue } from "./setup-people"

export function SetupReview({ groups, people }: { groups: QualitySetupGroup[]; people: SetupPeopleValue }) {
    const { data: members = [] } = useWorkspaceMembers()
    const administrator = members.find((m) => m.userId === people.administratorUserId)

    return (
        <div className="space-y-4 rounded-lg border border-border bg-card p-6">
            <dl className="grid gap-4 sm:grid-cols-3">
                <Datum label="Estructura">
                    {groups.length === 0 ? "Vacía, la armas después" : `Macroprocesos: ${groups.length}. Procesos: ${countProcesses(groups)}.`}
                </Datum>
                <Datum label="Año de los registros">{people.yearGrouping ? YEAR_GROUPING_LABEL[people.yearGrouping] : "Lo eliges en cada proceso"}</Datum>
                <Datum label="Administra la calidad">{administrator ? administrator.fullName || administrator.email : "Lo eliges después"}</Datum>
            </dl>
            {groups.length > 0 && (
                <ul className="space-y-3 border-t border-border pt-4">
                    {groups.map((g) => (
                        <li key={g.name}>
                            <p className="text-sm font-medium break-words text-foreground">{g.name}</p>
                            <p className="text-sm break-words text-muted-foreground">{g.processes.map((p) => p.name).join(" · ") || "Sin procesos"}</p>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

function Datum({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div>
            <dt className="text-xs text-muted-foreground">{label}</dt>
            <dd className="text-sm text-foreground">{children}</dd>
        </div>
    )
}
