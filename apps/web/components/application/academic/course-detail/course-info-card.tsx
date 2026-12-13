"use client"

import { GraduationCap, Clock, MapPin, UserCheck, School } from "lucide-react"
import { CourseGroup } from "@/types/academic-hierarchy"

interface CourseInfoCardProps {
    course: CourseGroup
}

export function CourseInfoCard({ course }: CourseInfoCardProps) {
    return (
        <div className="rounded-lg border border-border bg-card p-5 space-y-4">
            <div className="pb-2 border-b border-border/50">
                <h4 className="text-sm font-medium text-foreground">Información del curso</h4>
            </div>

            <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                        <GraduationCap className="size-4 text-muted-foreground" />
                        Grado
                    </span>
                    <span className="font-medium text-foreground">
                        {course.academicGradeName ?? "—"}
                    </span>
                </div>

                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                        <Clock className="size-4 text-muted-foreground" />
                        Jornada
                    </span>
                    <span className="text-foreground">
                        {course.shift ?? "No definida"}
                    </span>
                </div>

                {course.classroom && (
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground flex items-center gap-2">
                            <MapPin className="size-4 text-muted-foreground" />
                            Aula / Salón
                        </span>
                        <span className="text-foreground">{course.classroom}</span>
                    </div>
                )}

                {course.directorTeacherName && (
                    <div className="flex items-center justify-between">
                        <span className="text-muted-foreground flex items-center gap-2">
                            <UserCheck className="size-4 text-muted-foreground" />
                            Director de Curso
                        </span>
                        <span className="text-foreground">{course.directorTeacherName}</span>
                    </div>
                )}

                <div className="flex items-center justify-between">
                    <span className="text-muted-foreground flex items-center gap-2">
                        <School className="size-4 text-muted-foreground" />
                        Año escolar
                    </span>
                    <span className="font-mono text-muted-foreground">{course.academicYear}</span>
                </div>
            </div>
        </div>
    )
}
