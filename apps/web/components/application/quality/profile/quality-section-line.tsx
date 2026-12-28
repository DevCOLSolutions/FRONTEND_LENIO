"use client"

import { ArrowDown, ArrowUp, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import type { ProcessOption, ProcessOptionGroup } from "@/lib/quality-documents"
import { PROFILE_SECTIONS, type ProfileLine } from "@/lib/quality-profile"
import type { QualityProfileSection } from "@/types/quality-profile"

const NONE = "none"
const OTHER = "other"

interface LineProps {
    line: ProfileLine
    section: QualityProfileSection
    number: number
    isLast: boolean
    groups: ProcessOptionGroup[]
    externals: { publicId: ProcessOption["publicId"]; name: string }[]
    onChange: (patch: Partial<ProfileLine>) => void
    onMove: (step: -1 | 1) => void
    onRemove: () => void
    onEnter: () => void
}

export function QualitySectionLine({ line, section, number, isLast, groups, externals, onChange, onMove, onRemove, onEnter }: LineProps) {
    const { title, placeholder, connection } = PROFILE_SECTIONS[section]
    const name = `${title.toLowerCase()}, línea ${number}`

    return (
        <li className="space-y-2 rounded-lg border border-border p-3">
            <div className="flex items-center gap-1">
                <Input
                    value={line.text}
                    maxLength={300}
                    aria-label={`Texto de ${name}`}
                    placeholder={number === 1 ? placeholder : undefined}
                    autoFocus={!line.text && isLast}
                    onChange={(e) => onChange({ text: e.target.value })}
                    onKeyDown={(e) => {
                        if (e.key !== "Enter" || e.nativeEvent.isComposing) return
                        e.preventDefault()
                        if (isLast && line.text.trim()) onEnter()
                    }}
                    className="min-w-0 flex-1"
                />
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Subir ${name}`} disabled={number === 1} onClick={() => onMove(-1)}>
                    <ArrowUp className="size-4" />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Bajar ${name}`} disabled={isLast} onClick={() => onMove(1)}>
                    <ArrowDown className="size-4" />
                </Button>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar ${name}`} onClick={onRemove}>
                    <X className="size-4" />
                </Button>
            </div>

            {connection && (
                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-9 text-xs text-muted-foreground">{connection}</span>
                    <Select
                        value={line.other ? OTHER : (line.processId ?? NONE)}
                        onValueChange={(v) => onChange({ other: v === OTHER, processId: v === OTHER || v === NONE ? null : v })}
                    >
                        <SelectTrigger aria-label={`${connection}, ${name}`} className="min-w-48 flex-1">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value={NONE}>Sin indicar</SelectItem>
                            <SelectItem value={OTHER}>Otro: lo escribo</SelectItem>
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
                    {line.other && (
                        <Input
                            value={line.party}
                            maxLength={150}
                            aria-label={`Quién, ${name}`}
                            placeholder="Familias"
                            onChange={(e) => onChange({ party: e.target.value })}
                            className="min-w-40 flex-1"
                        />
                    )}
                </div>
            )}

            {section === "Requirement" && externals.length > 0 && (
                <Select value={line.externalDocumentId ?? NONE} onValueChange={(v) => onChange({ externalDocumentId: v === NONE ? null : v })}>
                    <SelectTrigger aria-label={`Documento externo de ${name}`} className="w-full">
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value={NONE}>Sin documento externo</SelectItem>
                        {externals.map((document) => (
                            <SelectItem key={document.publicId} value={document.publicId}>
                                {document.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            )}
        </li>
    )
}
