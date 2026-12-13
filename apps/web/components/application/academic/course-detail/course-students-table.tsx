"use client"

import { Badge } from "@workspace/ui/components/badge"
import { Users, Loader2 } from "lucide-react"
import { StudentDirectoryItem, EnrolledCourseStudent } from "@/types/academic-hierarchy"

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
    TarjetaIdentidad: "T.I.",
    CedulaCiudadania: "C.C.",
    RegistroCivil: "R.C.",
    CedulaExtranjeria: "C.E.",
    Pasaporte: "PAS",
    None: "—",
}

interface CourseStudentsTableProps {
    students: (StudentDirectoryItem | EnrolledCourseStudent)[]
    isLoading: boolean
    enrolledCount: number
}

type CourseStudentRow = StudentDirectoryItem & Partial<EnrolledCourseStudent>

export function CourseStudentsTable({
    students,
    isLoading,
    enrolledCount,
}: CourseStudentsTableProps) {
    return (
        <div className="rounded-lg border border-border bg-card overflow-hidden">
            {/* Table / List Header */}
            <div className="px-5 py-4 border-b border-border/50 flex items-center justify-between">
                <div>
                    <h4 className="text-sm font-medium text-foreground">
                        Estudiantes Matriculados
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                        {enrolledCount} {enrolledCount === 1 ? "estudiante asignado" : "estudiantes asignados"} a este curso
                    </p>
                </div>
                {isLoading && (
                    <Loader2 className="size-4 animate-spin text-muted-foreground" />
                )}
            </div>

            {/* Empty state */}
            {students.length === 0 && !isLoading ? (
                <div className="py-12 text-center space-y-2">
                    <div className="size-9 rounded-lg border border-border bg-muted/30 flex items-center justify-center mx-auto">
                        <Users className="size-4 text-muted-foreground" />
                    </div>
                    <p className="text-xs text-muted-foreground">
                        No hay estudiantes matriculados en este curso
                    </p>
                </div>
            ) : (
                /* Students list */
                <div className="divide-y divide-border/50">
                    {students.map((st, idx) => {
                        const row = st as CourseStudentRow
                        const studentId = row.studentPublicId || row.id || `st-${idx}`
                        const name = row.fullName || `${row.firstName || ""} ${row.lastName || ""}`.trim() || "Estudiante"
                        const initials = name
                            .split(" ")
                            .filter(Boolean)
                            .map((p: string) => p[0])
                            .slice(0, 2)
                            .join("")
                            .toUpperCase() || "E"

                        const isActive = row.isActive !== undefined
                            ? Boolean(row.isActive)
                            : (row.status ? row.status.toLowerCase() === "active" : true)

                        const statusText = row.status
                            ? (row.status.toLowerCase() === "active" ? "Activo" : row.status)
                            : (isActive ? "Activo" : "Inactivo")

                        return (
                            <div
                                key={studentId}
                                className="px-5 py-3 flex items-center gap-3 hover:bg-muted/30 transition-colors"
                            >
                                <span className="text-xs text-muted-foreground font-mono w-6 shrink-0 text-right">
                                    {idx + 1}
                                </span>
                                <div className="size-7 rounded-md border border-border bg-muted/40 font-medium flex items-center justify-center text-xs shrink-0 text-foreground">
                                    {initials}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-medium text-foreground truncate">
                                        {name}
                                    </p>
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-mono">
                                        {row.studentCode && <span>{row.studentCode}</span>}
                                        {row.enrollmentNumber && (
                                            <span className="text-muted-foreground/70">
                                                • Matrícula: {row.enrollmentNumber}
                                            </span>
                                        )}
                                        {!row.studentCode && !row.enrollmentNumber && <span>{row.documentNumber ?? "—"}</span>}
                                    </div>
                                </div>
                                <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
                                    {row.email && (
                                        <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                                            {row.email}
                                        </span>
                                    )}
                                    {row.documentNumber && (
                                        <span className="font-mono">
                                            {DOCUMENT_TYPE_LABELS[row.documentType as string] ?? ""} {row.documentNumber}
                                        </span>
                                    )}
                                </div>
                                <Badge
                                    variant="outline"
                                    className="text-xs px-2 py-0.5 border-border bg-muted/20"
                                >
                                    {statusText}
                                </Badge>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
