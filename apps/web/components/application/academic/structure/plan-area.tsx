"use client"

import { useRef, useState, type ReactNode } from "react"
import { Plus, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import { cn } from "@workspace/ui/lib/utils"
import { addSubject, gradeLabel, nameKey, type DraftArea, type DraftGrade, type DraftSubject } from "@/lib/academic-structure/plan"
import type { SchoolStage } from "@/types/academic-structure"
import { AddInline } from "./add-inline"

interface PlanAreaProps {
    area: DraftArea
    stage: SchoolStage
    /** Los grados del nivel abierto. */
    grades: DraftGrade[]
    onChange: (area: DraftArea) => void
    /** Solo en las áreas propias. */
    onRemove?: () => void
}

/** Un área dentro de un nivel: sus asignaturas y en qué grados van. Nada de aquí cambia los otros niveles. */
export function PlanArea({ area, stage, grades, onChange, onRemove }: PlanAreaProps) {
    const [isNaming, setIsNaming] = useState(false)
    const wantsOther = useRef(false)
    const isHere = (s: DraftSubject) => grades.some((g) => s.gradeKeys.includes(g.key))
    const chosen = area.subjects.filter(isHere)
    const available = area.subjects.filter((s) => !isHere(s) && s.offeredIn.includes(stage))
    const only = chosen.length === 1 && nameKey(chosen[0]!.name) === nameKey(area.name) ? chosen[0]! : null

    const setKeys = (id: string, gradeKeys: string[]) =>
        onChange({ ...area, subjects: area.subjects.map((s) => (s.id === id ? { ...s, gradeKeys } : s)) })
    const add = (s: DraftSubject) => {
        const suggested = grades.filter((g) => s.suggested.includes(g.number))
        setKeys(s.id, [...s.gradeKeys, ...(suggested.length > 0 ? suggested : grades).map((g) => g.key)])
    }

    const addMenu = (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button type="button" variant="ghost" size="icon-sm" aria-label={`Agregar una asignatura a ${area.name}`} title="Agregar una asignatura">
                    <Plus className="size-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
                align="end"
                onCloseAutoFocus={(e) => {
                    // El campo se abre cuando el menú ya soltó el foco, para poder escribir de una vez.
                    if (!wantsOther.current) return
                    e.preventDefault()
                    wantsOther.current = false
                    setIsNaming(true)
                }}
            >
                {available.map((s) => (
                    <DropdownMenuItem key={s.id} onSelect={() => add(s)}>
                        {s.name}
                    </DropdownMenuItem>
                ))}
                {available.length > 0 && <DropdownMenuSeparator />}
                <DropdownMenuItem onSelect={() => (wantsOther.current = true)}>Otra asignatura</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    )

    const chips = (s: DraftSubject) => (
        <span className="flex flex-1 flex-wrap items-center gap-1">
            {grades.map((g) => {
                const on = s.gradeKeys.includes(g.key)
                return (
                    <Button
                        key={g.key}
                        type="button"
                        size="sm"
                        variant="outline"
                        aria-pressed={on}
                        aria-label={`${s.name} en ${g.name}`}
                        onClick={() => setKeys(s.id, on ? s.gradeKeys.filter((k) => k !== g.key) : [...s.gradeKeys, g.key])}
                        className={cn("h-7 px-2 text-xs", on ? "border-primary bg-accent" : "text-muted-foreground")}
                    >
                        {gradeLabel(g)}
                    </Button>
                )
            })}
        </span>
    )
    const removeSubject = (s: DraftSubject) => (
        <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={`Quitar ${s.name}`}
            onClick={() => setKeys(s.id, s.gradeKeys.filter((k) => !grades.some((g) => g.key === k)))}
        >
            <X className="size-3.5" />
        </Button>
    )

    return (
        <li className="space-y-1.5 py-3">
            <Row name={area.name} isArea actions={<>{only ? removeSubject(only) : onRemove && <RemoveArea name={area.name} onRemove={onRemove} />}{addMenu}</>}>
                {only && chips(only)}
            </Row>
            {!only &&
                chosen.map((s) => (
                    <Row key={s.id} name={s.name} actions={removeSubject(s)}>
                        {chips(s)}
                    </Row>
                ))}
            {chosen.length === 0 && !isNaming && <p className="text-sm text-muted-foreground">Sin asignaturas. Agrégalas con el botón +.</p>}
            {isNaming && (
                <AddInline
                    isOpen
                    label="Otra asignatura"
                    placeholder="Nombre de la asignatura"
                    maxLength={150}
                    onAdd={(name) => onChange(addSubject(area, name, grades.map((g) => g.key)))}
                    onClose={() => setIsNaming(false)}
                />
            )}
        </li>
    )
}

function Row({ name, isArea, actions, children }: { name: string; isArea?: boolean; actions: ReactNode; children?: ReactNode }) {
    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span
                className={cn(
                    "min-w-0 flex-1 text-sm break-words",
                    children ? "sm:w-64 sm:flex-none" : "",
                    isArea ? "font-medium text-foreground" : "text-muted-foreground sm:pl-4"
                )}
            >
                {name}
            </span>
            {children && <span className="order-last flex w-full sm:order-0 sm:w-auto sm:flex-1">{children}</span>}
            <span className="flex shrink-0 items-center">{actions}</span>
        </div>
    )
}

function RemoveArea({ name, onRemove }: { name: string; onRemove: () => void }) {
    return (
        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar el área ${name}`} onClick={onRemove}>
            <X className="size-3.5" />
        </Button>
    )
}
