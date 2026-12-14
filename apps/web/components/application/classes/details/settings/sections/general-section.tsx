"use client"

import React, { useMemo, useState } from "react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectTrigger,
    SelectValue,
} from "@workspace/ui/components/select"
import { Clase } from "@/types/classes"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { useUpdateClass } from "@/hooks/classes/use-update-class"
import { useClaseStore } from "@/store/class-store"
import { getApiErrorMessage } from "@/lib/api/translator"
import { formatDate } from "@/lib/dateFormat"
import { normalizeText } from "@/lib/normalizeText"

const CURRENT = "__current__"

const sameName = (a?: string | null, b?: string | null) =>
    normalizeText((a ?? "").replace(/\s+/g, " ").trim()) === normalizeText((b ?? "").replace(/\s+/g, " ").trim())

export function GeneralSection({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const { data: curriculum, isLoading: isLoadingCurriculum } = useCurriculum()

    // Grados y asignaturas salen del catálogo del colegio, igual que al crear la clase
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
                }))
                .filter((area) => area.subjects.length > 0),
        [curriculum?.areas]
    )

    const [name, setName] = useState(clase.nombre ?? "")
    const [description, setDescription] = useState(clase.descripcion ?? clase.description ?? "")
    // Elección del docente; mientras no cambie nada se muestra la que ya tiene la clase
    const [gradeChoice, setGradeChoice] = useState<string | null>(null)
    const [subjectChoice, setSubjectChoice] = useState<string | null>(null)

    // Lo que ve el docente es el nombre guardado en la clase: se busca en el catálogo y, si no aparece, se muestra tal cual
    const matchedGrade = gradeLevels.find((g) => sameName(g.name, clase.grado) || sameName(g.shortCode, clase.grado))
    const matchedSubject = areas.flatMap((a) => a.subjects).find((s) => sameName(s.name, clase.area))
    const gradeValue = gradeChoice ?? matchedGrade?.id ?? (clase.grado ? CURRENT : "")
    const subjectValue = subjectChoice ?? matchedSubject?.id ?? (clase.area ? CURRENT : "")

    const selectedGrade = gradeLevels.find((g) => g.id === gradeValue)
    const selectedArea = areas.find((a) => a.subjects.some((s) => s.id === subjectValue))
    const selectedSubject = selectedArea?.subjects.find((s) => s.id === subjectValue)

    const updateClass = useUpdateClass(classId)
    const canSave = name.trim() !== "" && gradeValue !== "" && subjectValue !== ""

    const handleSave = async (event: React.FormEvent) => {
        event.preventDefault()
        if (!canSave) return
        const gradeName = selectedGrade?.name ?? clase.grado
        const subjectName = selectedSubject?.name ?? clase.area
        const trimmedDescription = description.trim() || null
        try {
            await updateClass.mutateAsync({
                name: name.trim(),
                subject: subjectName,
                grade: gradeName,
                ...(selectedGrade && { gradeLevelId: selectedGrade.id }),
                ...(selectedSubject && selectedArea && { subjectId: selectedSubject.id, areaId: selectedArea.id }),
                description: trimmedDescription,
            })
            useClaseStore.getState().setActive({
                ...clase,
                nombre: name.trim(),
                name: name.trim(),
                area: subjectName,
                subject: subjectName,
                grado: gradeName,
                grade: gradeName,
                gradeLevelPublicId: selectedGrade?.id ?? clase.gradeLevelPublicId,
                subjectPublicId: selectedSubject?.id ?? clase.subjectPublicId,
                curriculumAreaPublicId: selectedArea?.id ?? clase.curriculumAreaPublicId,
                descripcion: trimmedDescription,
                description: trimmedDescription,
            })
            setGradeChoice(null)
            setSubjectChoice(null)
            sileo.success({ title: "Clase actualizada", description: "Los datos de la clase se guardaron." })
        } catch (err) {
            sileo.error({
                title: "No se pudo guardar la clase",
                description: getApiErrorMessage(err, "Intenta nuevamente."),
            })
        }
    }

    return (
        <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="space-y-2">
                    <Label htmlFor="class-name">Nombre de la clase</Label>
                    <Input id="class-name" value={name} onChange={(e) => setName(e.target.value)} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor="class-subject">Asignatura</Label>
                    <Select value={subjectValue} onValueChange={(v) => v && setSubjectChoice(v)} disabled={isLoadingCurriculum}>
                        <SelectTrigger id="class-subject" className="w-full">
                            <SelectValue placeholder={isLoadingCurriculum ? "Cargando…" : "Selecciona una asignatura"} />
                        </SelectTrigger>
                        <SelectContent>
                            {!matchedSubject && clase.area && <SelectItem value={CURRENT}>{clase.area}</SelectItem>}
                            {areas.map((area) => (
                                <SelectGroup key={area.id}>
                                    <SelectLabel>{area.name}</SelectLabel>
                                    {area.subjects.map((s) => (
                                        <SelectItem key={s.id} value={s.id}>
                                            {s.name}
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="class-grade">Grado</Label>
                    <Select value={gradeValue} onValueChange={(v) => v && setGradeChoice(v)} disabled={isLoadingCurriculum}>
                        <SelectTrigger id="class-grade" className="w-full">
                            <SelectValue placeholder={isLoadingCurriculum ? "Cargando…" : "Selecciona un grado"} />
                        </SelectTrigger>
                        <SelectContent>
                            {!matchedGrade && clase.grado && <SelectItem value={CURRENT}>{clase.grado}</SelectItem>}
                            {gradeLevels.map((g) => (
                                <SelectItem key={g.id} value={g.id}>
                                    {g.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="class-year">Año escolar</Label>
                    <Input id="class-year" value={String(clase.academicYear || clase.año || "")} disabled readOnly />
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="class-description">Descripción</Label>
                <Textarea
                    id="class-description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-24 resize-y text-sm"
                />
            </div>

            <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                    {clase.codigo ? `Código ${clase.codigo} · ` : ""}Creada el {formatDate(clase.creadoEn)}
                </p>
                <Button type="submit" disabled={!canSave || updateClass.isPending}>
                    {updateClass.isPending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </div>
        </form>
    )
}
