"use client"

import { useMemo } from "react"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { useQualityProcesses } from "@/hooks/quality/use-quality"
import { processFilterOptions, SEARCH_STATUS_LABEL, SEARCH_TYPE_LABEL } from "@/lib/quality-search"
import type { QualitySearchFilters as Filters } from "@/types/quality-search"

const ALL = "all"

interface FiltersProps {
    filters: Filters
    manages: boolean
    onChange: (change: Partial<Filters>) => void
}

export function QualitySearchFilters({ filters, manages, onChange }: FiltersProps) {
    const { data: processes } = useQualityProcesses(false)
    const groups = useMemo(() => processFilterOptions(processes ?? []), [processes])

    return (
        <div className="flex flex-wrap gap-2">
            <Select value={filters.processId ?? ALL} onValueChange={(v) => onChange({ processId: v === ALL ? null : v })}>
                <SelectTrigger aria-label="Proceso" className="max-w-full min-w-48">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={ALL}>Todos los procesos</SelectItem>
                    {groups.map((group) => (
                        <SelectGroup key={group.options[0]!.publicId}>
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
            <Choice label="Tipo" all="Propios y externos" value={filters.type} options={SEARCH_TYPE_LABEL} onChange={(type) => onChange({ type })} />
            {manages && <Choice label="Estado" all="Cualquier estado" value={filters.status} options={SEARCH_STATUS_LABEL} onChange={(status) => onChange({ status })} />}
        </div>
    )
}

interface ChoiceProps<T extends string> {
    label: string
    all: string
    value: T | null
    options: Record<T, string>
    onChange: (value: T | null) => void
}

function Choice<T extends string>({ label, all, value, options, onChange }: ChoiceProps<T>) {
    return (
        <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? null : (v as T))}>
            <SelectTrigger aria-label={label} className="min-w-44">
                <SelectValue />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value={ALL}>{all}</SelectItem>
                {Object.entries<string>(options).map(([key, name]) => (
                    <SelectItem key={key} value={key}>
                        {name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    )
}
