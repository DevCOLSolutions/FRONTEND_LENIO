"use client"

import { AlertCircle, BookOpen, Loader2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { TooltipProvider } from "@workspace/ui/components/tooltip"
import { cn } from "@workspace/ui/lib/utils"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"
import { WizardFormState } from "../types"
import { StepHeader } from "../step-header"
import { FieldError, FieldLabel, WizardCard } from "../wizard-fields"
import { useClassCurriculum } from "../use-class-curriculum"

interface StepCurricularProps {
    formData: WizardFormState
    onChange: (updates: Partial<WizardFormState>) => void
    fieldErrors: Record<string, string | undefined>
}

/** Paso 1: lo curricular. De aquí salen las sugerencias de nombre, ícono y escala. */
export function StepCurricular({ formData, onChange, fieldErrors }: StepCurricularProps) {
    const { years } = useActiveAcademicYear()
    const c = useClassCurriculum(formData, onChange)

    return (
        <TooltipProvider delayDuration={150}>
            <div className="mx-auto max-w-4xl space-y-4">
                <StepHeader title="Datos curriculares" description="Empecemos por lo que vas a enseñar." />

                {c.isLoading ? (
                    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-border bg-muted/20 p-8">
                        <Loader2 className="size-6 animate-spin text-primary" />
                        <p className="text-sm text-muted-foreground">Estamos preparando las áreas y asignaturas...</p>
                    </div>
                ) : c.isError ? (
                    <div className="flex items-center justify-between gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
                        <div className="flex items-center gap-2">
                            <AlertCircle className="size-4 shrink-0" />
                            <span>No pudimos cargar las áreas y asignaturas.</span>
                        </div>
                        <Button type="button" variant="outline" size="sm" onClick={() => c.refetch()}>
                            Reintentar
                        </Button>
                    </div>
                ) : (
                    <WizardCard title="¿Qué vas a enseñar?" subtitle="Lenio los usa para sugerirte el nombre, el ícono y la escala." icon={BookOpen}>
                        <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <FieldLabel required help="Es el grupo de asignaturas del plan de estudios oficial. Por ejemplo, Matemáticas o Ciencias Naturales.">
                                    Área
                                </FieldLabel>
                                <Select value={formData.areaId || c.selectedArea?.id || ""} onValueChange={c.handleAreaChange}>
                                    <SelectTrigger className="w-full truncate">
                                        <SelectValue placeholder="Elige el área" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56">
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">Áreas del plan de estudios</SelectLabel>
                                            {c.areas.map((area) => (
                                                <SelectItem key={area.id} value={area.id}>
                                                    {area.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <FieldLabel required help="La materia que vas a dar. Te mostramos las del área que elegiste.">
                                    Asignatura
                                </FieldLabel>
                                <Select value={formData.subjectId} onValueChange={c.handleSubjectChange}>
                                    <SelectTrigger className={cn("w-full truncate", fieldErrors.subjectId && "border-destructive")}>
                                        <SelectValue placeholder="Elige la asignatura" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56">
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">
                                                {c.selectedArea ? `Asignaturas de ${c.selectedArea.name}` : "Asignaturas"}
                                            </SelectLabel>
                                            {c.availableSubjects.map((subject) => (
                                                <SelectItem key={subject.id} value={subject.id}>
                                                    {subject.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError message={fieldErrors.subjectId} />
                                {!fieldErrors.subjectId && c.selectedArea && c.availableSubjects.length === 0 && (
                                    <p className="mt-1 text-xs text-muted-foreground">Esta área todavía no tiene asignaturas.</p>
                                )}
                            </div>

                            <div className="space-y-1.5">
                                <FieldLabel required help="El grado escolar de tus estudiantes.">
                                    Grado
                                </FieldLabel>
                                <Select value={formData.gradeLevelId} onValueChange={c.handleGradeChange}>
                                    <SelectTrigger className={cn("w-full", fieldErrors.gradeLevelId && "border-destructive")}>
                                        <SelectValue placeholder="Elige el grado" />
                                    </SelectTrigger>
                                    <SelectContent className="max-h-56 w-full">
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">Grados</SelectLabel>
                                            {c.gradeLevels.map((grade) => (
                                                <SelectItem key={grade.id} value={grade.id}>
                                                    {grade.name}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError message={fieldErrors.gradeLevelId} />
                            </div>

                            <div className="space-y-1.5">
                                <FieldLabel
                                    htmlFor="course-id"
                                    optional
                                    help="Si das la misma materia a varios grupos del mismo grado, escribe cuál es este (9A, 6-1) para distinguirlos."
                                >
                                    Grupo o curso
                                </FieldLabel>
                                <Input
                                    id="course-id"
                                    value={formData.courseIdentifier}
                                    onChange={(e) => c.handleGroupChange(e.target.value)}
                                    placeholder="Ej: 9A, 6-1"
                                    className="uppercase"
                                />
                                <FieldError message={fieldErrors.courseIdentifier} />
                            </div>

                            <div className="space-y-1.5 sm:col-span-2">
                                <FieldLabel required help="El año escolar al que pertenece tu clase.">
                                    Año escolar
                                </FieldLabel>
                                <Select
                                    value={formData.academicYearId || ""}
                                    onValueChange={(val) => {
                                        const found = years.find((y) => y.id === val)
                                        if (found) onChange({ academicYearId: found.id, academicYear: found.yearNumber })
                                    }}
                                >
                                    <SelectTrigger className={cn("w-full", fieldErrors.academicYearId && "border-destructive")}>
                                        <SelectValue placeholder="Elige el año" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectGroup>
                                            <SelectLabel className="text-xs text-muted-foreground">Tus años escolares</SelectLabel>
                                            {years.map((y) => (
                                                <SelectItem key={y.id} value={y.id}>
                                                    {y.name || y.yearNumber}
                                                    {y.isCurrentActive || y.status === "active" ? " (Actual)" : y.status === "planning" ? " (En planeación)" : ""}
                                                </SelectItem>
                                            ))}
                                        </SelectGroup>
                                    </SelectContent>
                                </Select>
                                <FieldError message={fieldErrors.academicYearId} />
                            </div>
                        </div>
                    </WizardCard>
                )}
            </div>
        </TooltipProvider>
    )
}
