"use client"

import { useMemo, useRef, useState } from "react"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Clase } from "@/types/classes"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useUpdateClass } from "@/hooks/classes/use-update-class"
import { useClaseStore } from "@/store/class-store"
import { notify } from "@/store/alert-store"
import { getApiErrorMessage } from "@/lib/api/translator"
import { normalizeText } from "@/lib/normalizeText"
import { SettingsFooter } from "../settings-footer"
import { SettingsRow } from "../settings-row"
import { SaveStatus } from "../save-status"
import { useAutosave } from "../use-autosave"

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
    const updateClass = useUpdateClass(classId)
    const groupTouched = useRef(false)
    const autosave = useAutosave((err) => notify.error("No pudimos guardar", getApiErrorMessage(err, "Inténtalo otra vez en un momento.")))

    const save = (patch: Partial<{ area: string; subject: string; grade: string; group: string }>, delay = 0) => {
        const next = { area: areaValue, subject: subjectValue, grade: gradeValue, group, ...patch }
        if (!next.subject) return autosave.hold("Elige una asignatura para guardar")
        if (!next.grade) return autosave.hold("Elige un grado para guardar")
        const area = areas.find((a) => a.id === next.area)
        const subject = area?.subjects.find((s) => s.id === next.subject)
        const grade = gradeLevels.find((g) => g.id === next.grade)
        const gradeName = grade?.name ?? clase.grado
        const subjectName = subject?.name ?? clase.area
        const courseIdentifier = next.group.trim().toUpperCase()
        const sendGroup = groupTouched.current
        autosave.schedule(async () => {
            await updateClass.mutateAsync({
                name: clase.nombre,
                subject: subjectName,
                grade: gradeName,
                description: clase.descripcion || null,
                ...(grade && { gradeLevelId: grade.id }),
                ...(subject && area && { subjectId: subject.id, areaId: area.id }),
                ...(sendGroup && { courseIdentifier }),
            })
            const current = useClaseStore.getState().active ?? clase
            useClaseStore.getState().setActive({
                ...current,
                area: subjectName,
                subject: subjectName,
                grado: gradeName,
                grade: gradeName,
                gradeLevelPublicId: grade?.id ?? current.gradeLevelPublicId,
                subjectPublicId: subject?.id ?? current.subjectPublicId,
                curriculumAreaPublicId: subject ? area?.id : current.curriculumAreaPublicId,
                ...(sendGroup && { courseIdentifier }),
            })
        }, delay)
    }

    const handleAreaChange = (value: string) => {
        if (!value) return
        // Al cambiar de área se propone su primera asignatura
        const first = areas.find((a) => a.id === value)?.subjects[0]?.id
        const subject = value === savedAreaId ? null : (first ?? null)
        setAreaChoice(value)
        setSubjectChoice(subject)
        save({ area: value, subject: subject ?? (value === savedAreaId ? (savedSubject?.id ?? (clase.area ? CURRENT : "")) : "") })
    }

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="divide-y divide-border">
                <SettingsRow label="Área" htmlFor="class-area" help="Área del plan de estudios.">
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

                <SettingsRow label="Asignatura" htmlFor="class-subject" help="Asignatura de esta clase.">
                    <Select value={subjectValue} onValueChange={(v) => {
                        if (!v) return
                        setSubjectChoice(v)
                        save({ subject: v })
                    }} disabled={isLoading}>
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

                <SettingsRow label="Grado" htmlFor="class-grade" help="Grado de los estudiantes.">
                    <Select value={gradeValue} onValueChange={(v) => {
                        if (!v) return
                        setGradeChoice(v)
                        save({ grade: v })
                    }} disabled={isLoading}>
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

                <SettingsRow label="Grupo o curso" htmlFor="class-group" help="Opcional. Identifica el grupo.">
                    <Input id="class-group" value={group} maxLength={50} placeholder="Ej: 9A, 6-1" className="uppercase placeholder:normal-case" onChange={(e) => {
                        groupTouched.current = true
                        setGroup(e.target.value)
                        save({ group: e.target.value }, 800)
                    }} />
                </SettingsRow>

                <SettingsRow label="Año escolar" htmlFor="class-year" help="No es posible modificarlo.">
                    <Input id="class-year" value={String(clase.academicYear || clase.año || "")} disabled readOnly />
                </SettingsRow>
            </div>

            <SettingsFooter>
                <SaveStatus state={autosave.state} onRetry={autosave.retry} />
            </SettingsFooter>
        </div>
    )
}
