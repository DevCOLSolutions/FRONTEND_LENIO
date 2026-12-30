import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { isAt, weekGrid, type TimetableLesson } from "@/lib/academic/timetable"
import { placeOf, type MoveOption, type TimetablePlace } from "@/lib/academic/timetable-moves"
import type { SchoolShiftDto } from "@/lib/academic/school-shifts"
import { FreePlace, TimetableCell } from "./timetable-cell"

export interface GridLesson extends TimetableLesson {
    title: string
    subtitle: string
}

export interface GridAdjust {
    isPicking: boolean
    isPicked: (lesson: TimetableLesson) => boolean
    onPick: (lesson: TimetableLesson) => void
    optionAt: (place: TimetablePlace) => MoveOption | null
    onPlace: (place: TimetablePlace) => void
}

interface TimetableGridProps {
    shifts: SchoolShiftDto[]
    lessons: GridLesson[]
    /** Sin esto, el horario solo se lee. */
    adjust?: GridAdjust
}

/** La semana de un curso o de un docente: una fila por hora y una columna por día. */
export function TimetableGrid({ shifts, lessons, adjust }: TimetableGridProps) {
    const { rows, days } = weekGrid(shifts, lessons)

    const renderPlace = (place: TimetablePlace, here: GridLesson[]) => {
        const option = adjust?.isPicking ? adjust.optionAt(place) : null
        if (here.length === 0) return option && <FreePlace option={option} onClick={() => adjust!.onPlace(place)} />
        return here.map((l) => (
            <TimetableCell
                key={l.classId}
                lesson={l}
                option={option}
                isPicked={adjust?.isPicked(l)}
                onClick={adjust && (() => (option ? adjust.onPlace(place) : adjust.onPick(l)))}
            />
        ))
    }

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
                                        {renderPlace(placeOf(d.number, row), lessons.filter((l) => isAt(l, d.number, row)))}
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
