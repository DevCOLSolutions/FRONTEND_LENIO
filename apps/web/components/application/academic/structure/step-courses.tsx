"use client"

import { Checkbox } from "@workspace/ui/components/checkbox"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import {
    COURSE_STYLES,
    MAX_COURSES_PER_GRADE,
    applyTemplate,
    confirmedCourses,
    nextCourseName,
    type CourseStyle,
    type DraftCourse,
    type DraftCourses,
} from "@/lib/academic-structure/courses"
import type { DraftGrade } from "@/lib/academic-structure/plan"
import { AddInline } from "./add-inline"

interface StepCoursesProps {
    courses: DraftCourses
    grades: DraftGrade[]
    onChange: (courses: DraftCourses) => void
}

export function StepCourses({ courses, grades, onChange }: StepCoursesProps) {
    const setGrade = (key: string, list: DraftCourse[]) => onChange({ ...courses, byGrade: { ...courses.byGrade, [key]: list } })

    return (
        <div className="space-y-4">
            <div className="grid gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <Label>Cursos por grado</Label>
                    <Select value={String(courses.perGrade)} onValueChange={(n) => onChange(applyTemplate(grades, Number(n), courses.style))}>
                        <SelectTrigger className="w-full" aria-label="Cursos por grado">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {[1, 2, 3, 4, 5, 6].map((n) => (
                                <SelectItem key={n} value={String(n)}>
                                    {n === 1 ? "1 curso" : `${n} cursos`}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <div className="space-y-1.5">
                    <Label>Cómo los nombras</Label>
                    <Select value={courses.style} onValueChange={(s) => onChange(applyTemplate(grades, courses.perGrade, s as CourseStyle))}>
                        <SelectTrigger className="w-full" aria-label="Cómo los nombras">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            {COURSE_STYLES.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                    {s.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
                <p className="text-xs text-muted-foreground sm:col-span-2">Al cambiar esta plantilla, armamos de nuevo todos los cursos de abajo.</p>
            </div>

            <ul className="divide-y divide-border rounded-lg border border-border bg-card">
                {grades.map((g) => {
                    const list = courses.byGrade[g.key] ?? []
                    return (
                        <li key={g.key} className="flex flex-wrap items-center gap-2 px-4 py-3">
                            <span className="w-full text-sm font-medium text-foreground sm:w-32">{g.name}</span>
                            {list.map((c, i) => (
                                <label key={c.name} className="flex cursor-pointer items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm text-foreground">
                                    <Checkbox
                                        checked={c.included}
                                        onCheckedChange={(checked) => setGrade(g.key, list.map((x, n) => (n === i ? { ...x, included: checked === true } : x)))}
                                    />
                                    {c.name}
                                </label>
                            ))}
                            {list.length < MAX_COURSES_PER_GRADE && (
                                <AddInline
                                    label="Otro"
                                    placeholder="Nombre del curso"
                                    initial={nextCourseName(g, list, courses.style)}
                                    maxLength={50}
                                    onAdd={(name) =>
                                        setGrade(
                                            g.key,
                                            list.some((c) => c.name.toLowerCase() === name.toLowerCase())
                                                ? list.map((c) => (c.name.toLowerCase() === name.toLowerCase() ? { ...c, included: true } : c))
                                                : [...list, { name, included: true }]
                                        )
                                    }
                                />
                            )}
                        </li>
                    )
                })}
            </ul>
            <p className="text-sm text-muted-foreground">Total de cursos: {confirmedCourses(courses, grades).length}.</p>
        </div>
    )
}
