"use client"

import { useState } from "react"
import { useAcademicYears } from "@/hooks/academic/use-academic-years"
import { ClassCalendarSettings } from "@/components/application/academic/academic-years/class-calendar-settings"
import { Label } from "@workspace/ui/components/label"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

/** Ajustes del calendario de clases del espacio: horario por defecto y días sin clase de un año escolar. */
export function ClassCalendarSettingsView() {
    const { years, selectedYear, activeYear, isLoading } = useAcademicYears()
    const [pickedYearId, setPickedYearId] = useState<string | null>(null)

    const year = years.find((y) => y.id === pickedYearId) ?? selectedYear ?? activeYear ?? years[0]

    return (
        <div className="space-y-5 animate-in fade-in-50">
            <div className="space-y-0.5">
                <h2 className="text-lg tracking-tight text-foreground">Calendario de clases</h2>
                <p className="text-xs text-muted-foreground">
                    Cómo se organiza el horario de tus clases y qué días no hay clase
                </p>
            </div>

            {isLoading ? (
                <Skeleton className="h-40" />
            ) : !year ? (
                <p className="rounded-lg border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                    Crea un año escolar para configurar el calendario de clases.
                </p>
            ) : (
                <>
                    {years.length > 1 && (
                        <div className="space-y-2 sm:w-64">
                            <Label>Año escolar</Label>
                            <Select value={year.id} onValueChange={setPickedYearId}>
                                <SelectTrigger>
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {years.map((y) => (
                                        <SelectItem key={y.id} value={y.id}>
                                            {y.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    )}
                    <ClassCalendarSettings
                        academicYearId={year.id}
                        startDate={year.startDate}
                        endDate={year.endDate}
                        isClosed={year.status === "closed"}
                    />
                </>
            )}
        </div>
    )
}
