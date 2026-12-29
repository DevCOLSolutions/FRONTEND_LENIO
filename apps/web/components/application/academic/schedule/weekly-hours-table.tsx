"use client"

import { Fragment, useMemo, useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { cn } from "@workspace/ui/lib/utils"
import { useSetWeeklyHours } from "@/hooks/academic/use-school-shifts"
import { lessonsPerWeek, type SchoolShiftDto } from "@/lib/academic/school-shifts"
import { gradeTotal, hoursChanges, hoursTable, parseHours, savedHours, sharedHours, type Hours } from "@/lib/academic/weekly-hours"
import { getApiErrorMessage } from "@/lib/api/translator"
import type { AcademicGrade } from "@/types/academic-hierarchy"
import type { AreaItem } from "@/types/curriculum"

interface WeeklyHoursTableProps {
    yearId: string
    areas: AreaItem[]
    grades: AcademicGrade[]
    shifts: SchoolShiftDto[]
}

/** Cuántas horas a la semana tiene cada asignatura en cada grado, y si caben en la jornada. */
export function WeeklyHoursTable({ yearId, areas, grades, shifts }: WeeklyHoursTableProps) {
    const save = useSetWeeklyHours(yearId)
    const [edited, setEdited] = useState<Hours>({})
    const saved = useMemo(() => savedHours(areas), [areas])
    const table = useMemo(() => hoursTable(areas, grades.map((g) => g.id)), [areas, grades])
    const hours = { ...saved, ...edited }
    const changes = hoursChanges(saved, edited)
    const columns = grades.filter((g) => table.some((a) => a.rows.some((r) => r.subjectByGrade[g.id])))

    const setHours = (subjectIds: string[], text: string) =>
        setEdited((prev) => ({ ...prev, ...Object.fromEntries(subjectIds.map((id) => [id, parseHours(text)])) }))

    const handleSave = async () => {
        try {
            await save.mutateAsync(changes)
            setEdited({})
            sileo.success({ title: "Horas guardadas", description: "También se ven en el plan de estudios y en la carga de cada docente." })
        } catch (err) {
            sileo.error({ title: "No pudimos guardar las horas", description: getApiErrorMessage(err) })
        }
    }

    if (table.length === 0) {
        return <p className="rounded-lg border border-border p-4 text-sm text-muted-foreground">Este año lectivo todavía no tiene asignaturas en su plan de estudios.</p>
    }

    const cell = (label: string, ids: string[], value: number | null, placeholder = "–") => (
        <Input
            inputMode="numeric"
            value={value ?? ""}
            placeholder={placeholder}
            aria-label={label}
            disabled={save.isPending}
            onChange={(e) => setHours(ids, e.target.value)}
            onFocus={(e) => e.target.select()}
            className="mx-auto h-8 w-12 px-1 text-center tabular-nums"
        />
    )

    return (
        <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
                Escribe las horas de cada asignatura por grado. En la columna «Todos» pones las mismas horas en todos los grados de una vez.
            </p>
            <div className="overflow-x-auto rounded-lg border border-border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead className="min-w-44">Asignatura</TableHead>
                            <TableHead className="text-center">Todos</TableHead>
                            {columns.map((g) => (
                                <TableHead key={g.id} className="text-center" title={g.name}>
                                    {g.shortCode || g.name}
                                </TableHead>
                            ))}
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {table.map((area) => (
                            <Fragment key={area.id}>
                                <TableRow className="bg-muted/40 hover:bg-muted/40">
                                    <TableCell colSpan={columns.length + 2} className="py-1.5 text-xs font-medium text-muted-foreground">
                                        {area.name}
                                    </TableCell>
                                </TableRow>
                                {area.rows.map((row) => (
                                    <TableRow key={row.key}>
                                        <TableCell className="whitespace-normal py-1.5">{row.name}</TableCell>
                                        <TableCell className="py-1.5">
                                            {cell(`${row.name}, todos los grados`, Object.values(row.subjectByGrade), sharedHours(row, hours))}
                                        </TableCell>
                                        {columns.map((g) => {
                                            const subjectId = row.subjectByGrade[g.id]
                                            return (
                                                <TableCell key={g.id} className="py-1.5">
                                                    {subjectId && cell(`${row.name}, ${g.name}`, [subjectId], hours[subjectId] ?? null)}
                                                </TableCell>
                                            )
                                        })}
                                    </TableRow>
                                ))}
                            </Fragment>
                        ))}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={2}>Total a la semana</TableCell>
                            {columns.map((g) => {
                                const total = gradeTotal(table, hours, g.id)
                                const shift = shifts.find((s) => s.stages.includes(g.stage))
                                const limit = shift ? lessonsPerWeek(shift) : null
                                const over = limit !== null && total > limit
                                return (
                                    <TableCell key={g.id} className={cn("text-center tabular-nums", over && "text-destructive")}>
                                        {total}
                                        {limit !== null && <span className="block text-xs font-normal">{over ? `no caben, hay ${limit}` : `de ${limit}`}</span>}
                                    </TableCell>
                                )
                            })}
                        </TableRow>
                    </TableFooter>
                </Table>
            </div>
            <div className="flex items-center justify-end gap-3">
                {changes.length > 0 && !save.isPending && (
                    <>
                        <p className="text-sm text-muted-foreground" aria-live="polite">
                            Tienes cambios sin guardar.
                        </p>
                        <Button type="button" variant="outline" onClick={() => setEdited({})}>
                            Descartar
                        </Button>
                    </>
                )}
                <Button type="button" onClick={handleSave} disabled={changes.length === 0 || save.isPending}>
                    {save.isPending && <Loader2 className="size-4 animate-spin" />}
                    Guardar horas
                </Button>
            </div>
        </div>
    )
}
