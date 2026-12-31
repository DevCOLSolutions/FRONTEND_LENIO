"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ErrorState } from "@workspace/ui/components/error-state"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@workspace/ui/components/sheet"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { useGradeHistory } from "@/hooks/evaluations/use-grade-history"
import { usePeriodHistory } from "@/hooks/evaluations/use-period-reopenings"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDateTime } from "@/lib/dateFormat"
import { changedByText, gradeText } from "@/lib/grade-history"
import { periodEventText } from "@/lib/period-history"
import type { GradebookStudent } from "@/types/gradebook"

const EVERYONE = "all"

interface GradeHistorySheetProps {
    classId: string
    students: GradebookStudent[]
    decimalPlaces: number
    open: boolean
    onOpenChange: (open: boolean) => void
}

/** Quién cambió cada nota y quién cerró o reabrió cada periodo, cuándo y por qué. Solo se consulta. */
export function GradeHistorySheet({ open, onOpenChange, ...content }: GradeHistorySheetProps) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
                <SheetHeader className="border-b border-border px-6 py-4">
                    <SheetTitle className="text-lg">Historial de notas</SheetTitle>
                    <SheetDescription>Quién cambió cada nota y quién cerró o reabrió cada periodo. Nadie puede modificarlo ni borrarlo.</SheetDescription>
                </SheetHeader>
                <Tabs defaultValue="grades" className="flex-1 gap-4 overflow-y-auto px-6 py-5">
                    <TabsList>
                        <TabsTrigger value="grades">Notas</TabsTrigger>
                        <TabsTrigger value="periods">Periodos</TabsTrigger>
                    </TabsList>
                    <TabsContent value="grades">
                        <GradeHistory {...content} />
                    </TabsContent>
                    <TabsContent value="periods">
                        <PeriodHistory classId={content.classId} />
                    </TabsContent>
                </Tabs>
            </SheetContent>
        </Sheet>
    )
}

function PeriodHistory({ classId }: { classId: string }) {
    const { data: events = [], isLoading, isError, error, refetch } = usePeriodHistory(classId)
    if (isLoading) return <Skeleton className="h-40 w-full rounded-lg" />
    if (isError) return <ErrorState description={getApiErrorMessage(error)} onRetry={() => refetch()} />
    if (events.length === 0) return <p className="text-sm text-muted-foreground">Aquí aparece cuándo se cierra y se reabre cada periodo.</p>

    return (
        <ul className="divide-y divide-border rounded-lg border border-border bg-card">
            {events.map((e) => (
                <li key={e.id} className="space-y-1 px-4 py-3">
                    <p className="text-sm font-medium text-foreground">{periodEventText(e)}</p>
                    {e.reason && <p className="text-sm break-words text-muted-foreground">«{e.reason}»</p>}
                    <p className="text-xs text-muted-foreground">
                        {changedByText({ changedBy: e.by, capacity: e.capacity })} · {formatDateTime(e.atUtc)}
                    </p>
                </li>
            ))}
        </ul>
    )
}

function GradeHistory({ classId, students, decimalPlaces }: Omit<GradeHistorySheetProps, "open" | "onOpenChange">) {
    const [student, setStudent] = useState(EVERYONE)
    const history = useGradeHistory(classId, student === EVERYONE ? undefined : student)
    const changes = history.data?.pages.flat() ?? []

    return (
        <div className="space-y-4">
            <Select value={student} onValueChange={setStudent}>
                <SelectTrigger className="w-full" aria-label="Estudiante">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value={EVERYONE}>Todos los estudiantes</SelectItem>
                    {students.map((s) => (
                        <SelectItem key={s.id} value={s.id}>
                            {s.fullName}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>

            {history.isLoading ? (
                <Skeleton className="h-40 w-full rounded-lg" />
            ) : history.isError ? (
                <ErrorState description={getApiErrorMessage(history.error)} onRetry={() => history.refetch()} />
            ) : changes.length === 0 ? (
                <p className="text-sm text-muted-foreground">Aún no hay cambios de notas. Aquí aparecen desde la primera nota que se guarde.</p>
            ) : (
                <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                    {changes.map((c) => (
                        <li key={c.id} className="space-y-1 px-4 py-3">
                            <p className="text-sm font-medium break-words text-foreground">{c.studentName}</p>
                            <p className="text-sm break-words text-muted-foreground">
                                {c.activityName}: {gradeText(c.scoreBefore, c.excusedBefore, decimalPlaces)} →{" "}
                                <span className="font-medium text-foreground">{gradeText(c.scoreAfter, c.excusedAfter, decimalPlaces)}</span>
                            </p>
                            {c.reason && <p className="text-sm break-words text-muted-foreground">Motivo: {c.reason}</p>}
                            <p className="text-xs text-muted-foreground">
                                {changedByText(c)} · {formatDateTime(c.changedAtUtc)}
                            </p>
                        </li>
                    ))}
                </ul>
            )}

            {history.hasNextPage && (
                <Button variant="outline" size="sm" onClick={() => history.fetchNextPage()} disabled={history.isFetchingNextPage}>
                    {history.isFetchingNextPage && <Loader2 className="size-4 animate-spin" />}
                    Ver más
                </Button>
            )}
        </div>
    )
}
