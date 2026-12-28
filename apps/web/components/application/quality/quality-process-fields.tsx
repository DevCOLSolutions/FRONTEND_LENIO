"use client"

import { Checkbox } from "@workspace/ui/components/checkbox"
import { Field, FieldLabel } from "@workspace/ui/components/field"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import type { ProcessOptionGroup } from "@/lib/quality-documents"

interface MainProps {
    groups: ProcessOptionGroup[]
    main: string
    onChange: (processId: string) => void
}

/** El proceso que responde por el documento. */
export function QualityMainProcessField({ groups, main, onChange }: MainProps) {
    return (
        <Field>
            <FieldLabel htmlFor="quality-document-main">Proceso principal</FieldLabel>
            <Select value={main} onValueChange={onChange}>
                <SelectTrigger id="quality-document-main">
                    <SelectValue placeholder="Elige un proceso" />
                </SelectTrigger>
                <SelectContent>
                    {groups.map((group) => (
                        <SelectGroup key={group.label}>
                            <SelectLabel>{group.label}</SelectLabel>
                            {group.options.map((option) => (
                                <SelectItem key={option.publicId} value={option.publicId}>
                                    {option.label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    ))}
                </SelectContent>
            </Select>
        </Field>
    )
}

interface RelatedProps extends Omit<MainProps, "onChange"> {
    related: string[]
    onChange: (processIds: string[]) => void
}

/** Los demás procesos donde también se consulta. */
export function QualityRelatedProcessesField({ groups, main, related, onChange }: RelatedProps) {
    const others = groups
        .map((group) => ({ ...group, options: group.options.filter((option) => option.publicId !== main) }))
        .filter((group) => group.options.length > 0)
    if (others.length === 0) return null
    return (
        <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-foreground">También aparece en</legend>
            <div className="max-h-48 space-y-3 overflow-y-auto rounded-lg border border-border p-3">
                {others.map((group) => (
                    <div key={group.label} className="space-y-1.5">
                        <p className="text-xs text-muted-foreground">{group.label}</p>
                        {group.options.map((option) => (
                            <label key={option.publicId} className="flex cursor-pointer items-start gap-2 text-sm text-foreground">
                                <Checkbox
                                    className="mt-0.5"
                                    checked={related.includes(option.publicId)}
                                    onCheckedChange={(on) => onChange(on === true ? [...related, option.publicId] : related.filter((id) => id !== option.publicId))}
                                />
                                <span className="min-w-0 break-words">{option.label}</span>
                            </label>
                        ))}
                    </div>
                ))}
            </div>
            <p className="text-xs text-muted-foreground">Es el mismo documento en todos: no creamos copias.</p>
        </fieldset>
    )
}
