"use client"

import { X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"

interface PeoplePickerProps {
    id: string
    label: string
    description?: string
    value: string[]
    onChange: (userIds: string[]) => void
}

/** Elige a varios miembros del colegio. */
export function QualityPeoplePicker({ id, label, description, value, onChange }: PeoplePickerProps) {
    const { data: members = [] } = useWorkspaceMembers()
    const people = members.map((m) => ({ userId: m.userId, name: m.fullName || m.email }))
    const available = people.filter((p) => !value.includes(p.userId))
    const nameOf = (userId: string) => people.find((p) => p.userId === userId)?.name ?? "Una persona"

    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            {value.length > 0 && (
                <ul className="flex flex-wrap gap-2">
                    {value.map((userId) => (
                        <li key={userId} className="flex max-w-full items-center gap-1 rounded-lg border border-border py-1 pr-1 pl-3 text-sm text-foreground">
                            <span className="min-w-0 truncate">{nameOf(userId)}</span>
                            <Button type="button" variant="ghost" size="icon-xs" aria-label={`Quitar a ${nameOf(userId)}`} onClick={() => onChange(value.filter((v) => v !== userId))}>
                                <X />
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
            {/* Siempre vacío: cada persona elegida pasa a la lista de arriba. */}
            <Select value="" onValueChange={(userId) => userId && onChange([...value, userId])} disabled={available.length === 0}>
                <SelectTrigger id={id}>
                    <SelectValue placeholder={available.length === 0 ? "No hay más personas para agregar" : "Agregar a una persona"} />
                </SelectTrigger>
                <SelectContent>
                    {available.map((p) => (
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
