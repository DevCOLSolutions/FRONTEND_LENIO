"use client"

import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import type { QualitySetupPayload } from "@/types/quality"
import { QualityYearChoice } from "../quality-year-choice"

export type SetupPeopleValue = Omit<QualitySetupPayload, "groups">

const LATER = "later"

export function SetupPeople({ value, onChange }: { value: SetupPeopleValue; onChange: (value: SetupPeopleValue) => void }) {
    const { data: members = [] } = useWorkspaceMembers()
    // El propietario y los administradores ya pueden, sin cargo
    const candidates = members.filter((m) => m.role?.toLowerCase() === "member")

    return (
        <div className="space-y-6">
            <Field>
                <FieldLabel htmlFor="quality-setup-admin">¿Quién administra la calidad?</FieldLabel>
                <Select
                    value={value.administratorUserId ?? LATER}
                    onValueChange={(v) => onChange({ ...value, administratorUserId: v === LATER ? null : v })}
                >
                    <SelectTrigger id="quality-setup-admin">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={LATER}>Lo elijo después</SelectItem>
                        {candidates.map((m) => (
                            <SelectItem key={m.userId} value={m.userId}>
                                {m.fullName || m.email}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
                <FieldDescription className="text-xs">El propietario y los administradores del espacio ya pueden hacerlo.</FieldDescription>
            </Field>
            <QualityYearChoice value={value.yearGrouping} onChange={(yearGrouping) => onChange({ ...value, yearGrouping })} />
            <p className="text-sm text-muted-foreground">
                Los demás miembros solo consultan: verán cada proceso cuando tenga un documento vigente para ellos.
            </p>
        </div>
    )
}
