"use client"

import React, { useMemo, useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Clase } from "@/types/classes"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useUpdateClass } from "@/hooks/classes/use-update-class"
import { useClaseStore } from "@/store/class-store"
import { notify } from "@/store/alert-store"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { normalizeText } from "@/lib/normalizeText"
import { SettingsFooter } from "../settings-footer"
import { SettingsRow } from "../settings-row"

/** Valor de la opción que representa lo que la clase ya tiene y no está en el plan de estudios. */
const CURRENT = "__current__"

const sameName = (a?: string | null, b?: string | null) =>
    normalizeText((a ?? "").replace(/\s+/g, " ").trim()) === normalizeText((b ?? "").replace(/\s+/g, " ").trim())

/** Datos académicos: los mismos que se piden al crear la clase. */
export function GeneralSection({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const { data: curriculum, isLoading } = useCurriculum()

    const gradeLevels = useMemo(
        () => [...(curriculum?.gradeLevels ?? [])].filter((g) => g.isActive !== false).sort((a, b) => a.order - b.order),
        [curriculum?.gradeLevels]
    )
    const areas = useMemo(
        () =>
            [...(curriculum?.areas ?? [])]
                .sort((a, b) => a.order - b.order)
                .map((area) => ({
                    ...area,
                    subjects: [...(area.subjects ?? [])].filter((s) => s.isActive !== false).sort((a, b) => a.order - b.order),
                })),
        [curriculum?.areas]
    )

    // Lo que la clase tiene hoy: primero por identificador y, si no, por nombre
    const allSubjects = areas.flatMap((a) => a.subjects.map((s) => ({ ...s, areaId: a.id })))
    const savedSubject = allSubjects.find((s) => s.id === clase.subjectPublicId) ?? allSubjects.find((s) => sameName(s.name, clase.area))
    const savedAreaId = areas.find((a) => a.id === clase.curriculumAreaPublicId)?.id ?? savedSubject?.areaId ?? ""
    const savedGradeId =
        gradeLevels.find((g) => g.id === clase.gradeLevelPublicId)?.id ?? gradeLevels.find((g) => sameName(g.name, clase.grado))?.id

    const [areaChoice, setAreaChoice] = useState<string | null>(null)
    const [subjectChoice, setSubjectChoice] = useState<string | null>(null)
    const [gradeChoice, setGradeChoice] = useState<string | null>(null)
    const [group, setGroup] = useState(clase.courseIdentifier ?? "")

    const areaValue = areaChoice ?? savedAreaId
    const selectedArea = areas.find((a) => a.id === areaValue)
    const keepsSavedSubject = areaValue === savedAreaId
    const subjectValue = subjectChoice ?? (keepsSavedSubject ? (savedSubject?.id ?? (clase.area ? CURRENT : "")) : "")
    const gradeValue = gradeChoice ?? savedGradeId ?? (clase.grado ? CURRENT : "")
    const selectedSubject = selectedArea?.subjects.find((s) => s.id === subjectValue)
    const selectedGrade = gradeLevels.find((g) => g.id === gradeValue)

    const updateClass = useUpdateClass(classId)
    const canSave = subjectValue !== "" && gradeValue !== ""

    const handleAreaChange = (value: string) => {
        if (!value) return
        setAreaChoice(value)
        // Al cambiar de área se propone su primera asignatura
        setSubjectChoice(value === savedAreaId ? null : (areas.find((a) => a.id === value)?.subjects[0]?.id ?? null))
    }

    const handleSave = async (event: React.FormEvent) => {
        event.preventDefault()
        if (!canSave) return
        const gradeName = selectedGrade?.name ?? clase.grado
        const subjectName = selectedSubject?.name ?? clase.area
        const courseIdentifier = group.trim().toUpperCase()
        const groupChanged = courseIdentifier !== (clase.courseIdentifier ?? "")
        try {
            await updateClass.mutateAsync({
                name: clase.nombre,
                subject: subjectName,
                grade: gradeName,
                description: clase.descripcion || null,
                ...(selectedGrade && { gradeLevelId: selectedGrade.id }),
                ...(selectedSubject && selectedArea && { subjectId: selectedSubject.id, areaId: selectedArea.id }),
                ...(groupChanged && { courseIdentifier }),
            })
            useClaseStore.getState().setActive({
                ...clase,
                area: subjectName,
                subject: subjectName,
                grado: gradeName,
                grade: gradeName,
                gradeLevelPublicId: selectedGrade?.id ?? clase.gradeLevelPublicId,
                subjectPublicId: selectedSubject?.id ?? clase.subjectPublicId,
                curriculumAreaPublicId: selectedSubject ? selectedArea?.id : clase.curriculumAreaPublicId,
                courseIdentifier,
            })
            notify.success("Guardamos los cambios", "Actualizamos los datos académicos de tu clase.")
        } catch (err) {
            notify.error("No pudimos guardar", getApiErrorMessage(err, "Inténtalo otra vez en un momento."))
        }
    }

    return (
        <form onSubmit={handleSave} className="flex flex-1 flex-col gap-4">
            <div className="divide-y divide-border">
                <SettingsRow label="Área" htmlFor="class-area" help="El grupo del plan de estudios al que pertenece.">
                    <Select value={areaValue} onValueChange={handleAreaChange} disabled={isLoading}>
                        <SelectTrigger id="class-area" className="w-full">
                            <SelectValue placeholder={isLoading ? "Cargando…" : "Elige el área"} />
                        </SelectTrigger>
                        <SelectContent>
                            {areas.map((a) => (
                                <SelectItem key={a.id} value={a.id}>
                                    {a.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </SettingsRow>

                <SettingsRow label="Asignatura" htmlFor="class-subject" help="Te mostramos las del área que elegiste.">
                    <Select value={subjectValue} onValueChange={(v) => v && setSubjectChoice(v)} disabled={isLoading}>
                        <SelectTrigger id="class-subject" className="w-full">
                            <SelectValue placeholder={isLoading ? "Cargando…" : "Elige la asignatura"} />
                        </SelectTrigger>
                        <SelectContent>
                            {keepsSavedSubject && !savedSubject && clase.area && <SelectItem value={CURRENT}>{clase.area}</SelectItem>}
                            {selectedArea?.subjects.map((s) => (
                                <SelectItem key={s.id} value={s.id}>
                                    {s.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {selectedArea && selectedArea.subjects.length === 0 && (
                        <p className="text-xs text-muted-foreground">Esta área todavía no tiene asignaturas.</p>
                    )}
                </SettingsRow>

                <SettingsRow label="Grado" htmlFor="class-grade" help="El grado escolar de tus estudiantes.">
                    <Select value={gradeValue} onValueChange={(v) => v && setGradeChoice(v)} disabled={isLoading}>
                        <SelectTrigger id="class-grade" className="w-full">
                            <SelectValue placeholder={isLoading ? "Cargando…" : "Elige el grado"} />
                        </SelectTrigger>
                        <SelectContent>
                            {!savedGradeId && clase.grado && <SelectItem value={CURRENT}>{clase.grado}</SelectItem>}
                            {gradeLevels.map((g) => (
                                <SelectItem key={g.id} value={g.id}>
                                    {g.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </SettingsRow>

                <SettingsRow label="Grupo o curso" htmlFor="class-group" help="Opcional. Para distinguir grupos del mismo grado.">
                    <Input id="class-group" value={group} maxLength={50} placeholder="Ej: 9A, 6-1" className="uppercase placeholder:normal-case" onChange={(e) => setGroup(e.target.value)} />
                </SettingsRow>

                <SettingsRow label="Año escolar" htmlFor="class-year" help="Se elige al crear la clase y no cambia.">
                    <Input id="class-year" value={String(clase.academicYear || clase.año || "")} disabled readOnly />
                </SettingsRow>
            </div>

            <p className="text-xs text-muted-foreground">
                {clase.codigo ? `Código ${clase.codigo} · ` : ""}Creada el {formatDate(clase.creadoEn)}
            </p>

            <SettingsFooter>
                <Button type="submit" disabled={!canSave || updateClass.isPending}>
                    {updateClass.isPending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </SettingsFooter>
        </form>
    )
}
