import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { isAt, weekGrid, type TimetableLesson } from "@/lib/academic/timetable"
import type { SchoolShiftDto } from "@/lib/academic/school-shifts"

export interface GridLesson extends TimetableLesson {
    title: string
    subtitle: string
}

/** La semana de un curso o de un docente: una fila por hora y una columna por día. */
export function TimetableGrid({ shifts, lessons }: { shifts: SchoolShiftDto[]; lessons: GridLesson[] }) {
    const { rows, days } = weekGrid(shifts)
    return (
        <div className="overflow-x-auto rounded-lg border border-border">
            <Table className="min-w-160 table-fixed">
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-28">Hora</TableHead>
                        {days.map((d) => (
                            <TableHead key={d.number}>{d.name}</TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {rows.map((row) => (
                        <TableRow key={`${row.startTime}-${row.endTime}`} className={row.isBreak ? "bg-muted/40 hover:bg-muted/40" : "hover:bg-transparent"}>
                            <TableCell className={row.isBreak ? "py-1.5" : "align-top"}>
                                {!row.isBreak && row.label && <p className="font-medium text-foreground">{row.label}</p>}
                                <p className="text-xs tabular-nums text-muted-foreground">
                                    {row.startTime} – {row.endTime}
                                </p>
                            </TableCell>
                            {row.isBreak ? (
                                <TableCell colSpan={days.length} className="py-1.5 text-xs text-muted-foreground">
                                    {row.label}
                                </TableCell>
                            ) : (
                                days.map((d) => (
                                    <TableCell key={d.number} className="border-l border-border align-top whitespace-normal">
                                        {lessons
                                            .filter((l) => isAt(l, d.number, row))
                                            .map((l) => (
                                                <div key={l.classId}>
                                                    <p className="line-clamp-2 text-sm font-medium text-foreground" title={l.title}>
                                                        {l.title}
                                                    </p>
                                                    <p className="truncate text-xs text-muted-foreground" title={l.subtitle}>
                                                        {l.subtitle}
                                                    </p>
                                                </div>
                                            ))}
                                    </TableCell>
                                ))
                            )}
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
