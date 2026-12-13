"use client"

import React, { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { ArrowLeft, Pencil } from "lucide-react"
import { CourseGroup } from "@/types/academic-hierarchy"
import { CourseEditDialog } from "./course-edit-dialog"

export interface CourseDetailHeaderProps {
    course: CourseGroup
    onBack: () => void
    backLabel?: string
    onCourseUpdated?: (updated: CourseGroup) => void
}

export function CourseDetailHeader({
    course,
    onBack,
    backLabel = "Cursos",
    onCourseUpdated,
}: CourseDetailHeaderProps) {
    const [isEditOpen, setIsEditOpen] = useState(false)

    return (
        <div className="space-y-3">
            {/* Back breadcrumb */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onBack}
                        className="text-xs gap-1.5 h-7 px-2 text-muted-foreground hover:text-foreground"
                    >
                        <ArrowLeft className="size-3.5" />
                        {backLabel}
                    </Button>
                    <span className="text-muted-foreground/40 text-xs">/</span>
                    <span className="text-xs font-medium text-foreground">{course.name}</span>
                </div>

                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditOpen(true)}
                    className="text-xs h-7 px-2.5 gap-1.5"
                >
                    <Pencil className="size-3 text-muted-foreground" />
                    <span>Editar curso</span>
                </Button>
            </div>

            {/* Section title & badges */}
            <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl text-foreground">
                        {course.name}
                    </h2>
                    {course.shortCode && (
                        <Badge variant="outline" className="text-xs font-mono">
                            {course.shortCode}
                        </Badge>
                    )}
                    <Badge variant="secondary" className="text-xs font-normal">
                        {course.shift ?? "Sin jornada"}
                    </Badge>
                    {course.isActive === false && (
                        <Badge variant="destructive" className="text-xs font-normal">
                            Inactivo
                        </Badge>
                    )}
                </div>
                <p className="text-xs text-muted-foreground">
                    {course.academicGradeName ?? "Grado"} · Año lectivo {course.academicYear}
                </p>
            </div>

            <CourseEditDialog
                open={isEditOpen}
                onOpenChange={setIsEditOpen}
                course={course}
                onSuccess={onCourseUpdated}
                onDeleted={onBack}
            />
        </div>
    )
}
