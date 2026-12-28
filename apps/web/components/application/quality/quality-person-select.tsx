"use client"

import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import type { QualityPerson } from "@/types/quality"

const NOBODY = "nobody"

interface PersonSelectProps {
    id: string
    label: string
    /** Qué pasa si no se elige a nadie. */
    emptyLabel: string
    description?: string
    value: string | null
    /** Quien está guardado: sigue apareciendo aunque ya no sea miembro. */
    saved?: QualityPerson | null
    onChange: (userId: string | null) => void
}

/** Elige a un miembro del colegio, o a nadie. */
export function QualityPersonSelect({ id, label, emptyLabel, description, value, saved, onChange }: PersonSelectProps) {
    const { data: members = [] } = useWorkspaceMembers()
    const people = members.map((m) => ({ userId: m.userId, name: m.fullName || m.email }))
    if (saved && !people.some((p) => p.userId === saved.userId)) people.push({ userId: saved.userId, name: saved.name })

    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <Select value={value ?? NOBODY} onValueChange={(v) => onChange(v === NOBODY ? null : v)}>
                <SelectTrigger id={id}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={NOBODY}>{emptyLabel}</SelectItem>
                    {people.map((p) => (
                        <SelectItem key={p.userId} value={p.userId}>
                            {p.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            {description && <FieldDescription className="text-xs">{description}</FieldDescription>}
        </Field>
    )
}
