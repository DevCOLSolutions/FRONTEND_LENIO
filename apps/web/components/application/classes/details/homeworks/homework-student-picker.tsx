"use client"

import { useMemo, useState } from "react"
import { Search } from "lucide-react"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@workspace/ui/components/input-group"
import { Estudiante } from "@/types/student"

interface StudentPickerProps {
    students: Estudiante[]
    value: string[]
    onChange: (ids: string[]) => void
}

export const studentIdOf = (s: Estudiante, idx = 0) => s.id || s.studentId || s.nanoId || String(idx)

/** Lista con buscador para elegir estudiantes específicos. */
export function StudentPicker({ students, value, onChange }: StudentPickerProps) {
    const [search, setSearch] = useState("")

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase()
        return students
            .map((s, i) => ({ s, id: studentIdOf(s, i) }))
            .filter(({ s }) => !q || `${s.apellido} ${s.nombre}`.toLowerCase().includes(q))
    }, [students, search])

    const toggle = (id: string) => onChange(value.includes(id) ? value.filter((v) => v !== id) : [...value, id])
    const allFilteredSelected = filtered.length > 0 && filtered.every(({ id }) => value.includes(id))

    return (
        <div className="space-y-2">
            <div className="flex items-center gap-2">
                <InputGroup className="flex-1">
                    <InputGroupInput placeholder="Buscar estudiante" value={search} onChange={(e) => setSearch(e.target.value)} />
                    <InputGroupAddon>
                        <Search className="size-4" />
                    </InputGroupAddon>
                </InputGroup>
                <button
                    type="button"
                    className="shrink-0 cursor-pointer text-xs text-muted-foreground hover:text-foreground"
                    onClick={() => {
                        const ids = filtered.map(({ id }) => id)
                        onChange(allFilteredSelected ? value.filter((v) => !ids.includes(v)) : Array.from(new Set([...value, ...ids])))
                    }}
                >
                    {allFilteredSelected ? "Quitar todos" : "Seleccionar todos"}
                </button>
            </div>

            <div className="max-h-48 divide-y divide-border overflow-y-auto rounded-lg border border-border bg-card">
                {filtered.length === 0 ? (
                    <p className="p-3 text-center text-xs text-muted-foreground">Sin resultados</p>
                ) : (
                    filtered.map(({ s, id }) => (
                        <label key={id} className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm">
                            <Checkbox checked={value.includes(id)} onCheckedChange={() => toggle(id)} />
                            <span className="min-w-0 truncate">
                                <span className="font-medium">{s.apellido}</span> {s.nombre}
                            </span>
                        </label>
                    ))
                )}
            </div>
            <p className="text-xs text-muted-foreground">
                {value.length} {value.length === 1 ? "seleccionado" : "seleccionados"}
            </p>
        </div>
    )
}
