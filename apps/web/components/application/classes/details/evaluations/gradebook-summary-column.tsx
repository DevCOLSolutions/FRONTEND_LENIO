"use client"

import React, { useMemo } from "react"
import { GradebookStudent, PerformanceLevelDto } from "@/types/gradebook"
import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"
import { cn } from "@workspace/ui/lib/utils"
import { MessageSquareText } from "lucide-react"

interface GradebookSummaryColumnProps {
    student: GradebookStudent
    definitiveScore?: number | null
    passingScore?: number
    decimalPlaces?: number
    performanceLevels?: PerformanceLevelDto[]
    index: number
    onOpenObservation?: (student: GradebookStudent) => void
    observation?: string | null
}

function GradebookStudentRowHeaderComponent({
    student,
    definitiveScore,
    passingScore = 3.0,
    decimalPlaces = 1,
    performanceLevels = [],
    index,
    onOpenObservation,
    observation,
}: GradebookSummaryColumnProps) {
    const hasScore = definitiveScore !== null && definitiveScore !== undefined && !isNaN(definitiveScore)
    const isPassing = hasScore && (definitiveScore as number) >= passingScore

    // Determinar nivel de desempeño según la escala
    const matchedLevel = useMemo(() => {
        if (!hasScore) return null
        const score = definitiveScore as number
        return performanceLevels.find((lvl) => score >= lvl.minScore && score <= lvl.maxScore) || null
    }, [hasScore, definitiveScore, performanceLevels])

    const initials = useMemo(() => {
        return `${student.firstName?.[0] || ""}${student.lastName?.[0] || ""}`.toUpperCase() || "E"
    }, [student.firstName, student.lastName])

    return (
        <div className="flex items-center justify-between px-2.5 h-full bg-transparent select-none contain-layout w-full max-w-full overflow-hidden group/student-header">
            {/* Información del estudiante */}
            <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className="text-xs shrink-0 text-muted-foreground">
                    {index}.
                </span>

                <div className="flex flex-col min-w-0 flex-1">
                    <span
                        className="text-xs truncate leading-tight"
                        title={student.fullName}
                    >
                        {student.lastName ? `${student.lastName} ${student.firstName}` : student.fullName}
                    </span>
                </div>
            </div>

            {/* Botón rápido de observación */}
            {onOpenObservation && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation()
                        onOpenObservation(student)
                    }}
                    className={cn(
                        "size-5 rounded flex items-center justify-center transition-colors cursor-pointer shrink-0 ml-1",
                        observation
                            ? "text-primary hover:bg-primary/10"
                            : "text-muted-foreground/30 hover:text-foreground hover:bg-muted/80 opacity-0 group-hover/student-header:opacity-100 focus:opacity-100"
                    )}
                    title={observation ? `Observación: ${observation}` : "Añadir observación"}
                >
                    <MessageSquareText className="size-3.5" />
                </button>
            )}
        </div>
    )
}

export const GradebookStudentRowHeader = React.memo(
    GradebookStudentRowHeaderComponent,
    (prev, next) => {
        return (
            prev.student.id === next.student.id &&
            prev.student.fullName === next.student.fullName &&
            prev.definitiveScore === next.definitiveScore &&
            prev.passingScore === next.passingScore &&
            prev.decimalPlaces === next.decimalPlaces &&
            prev.index === next.index &&
            prev.observation === next.observation &&
            prev.onOpenObservation === next.onOpenObservation
        )
    }
)
