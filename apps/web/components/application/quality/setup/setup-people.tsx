"use client"

import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { SettingsRow } from "@/components/application/settings/workspace/settings-block"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"

export interface SetupPeopleValue {
    administratorUserId: string | null
    visibleToMembers: boolean
}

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
            <SettingsRow
                title="Mostrar los procesos a todos los miembros"
                description="Podrán consultarlos, sin cambiar nada ni ver el historial. Después lo decides proceso por proceso."
            >
                <Switch
                    checked={value.visibleToMembers}
                    onCheckedChange={(visibleToMembers) => onChange({ ...value, visibleToMembers })}
                    aria-label="Mostrar los procesos a todos los miembros"
                />
            </SettingsRow>
        </div>
    )
}
