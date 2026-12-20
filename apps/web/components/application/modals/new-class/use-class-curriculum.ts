"use client"

import { useMemo } from "react"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"
import type { WizardFormState } from "./types"

/**
 * Lo curricular que el asistente necesita: áreas, asignaturas y grados ordenados, la selección actual y los
 * manejadores que, al elegir una opción, sugieren el nombre y el ícono de la clase mientras el docente no los haya editado.
 */
export function useClassCurriculum(formData: WizardFormState, onChange: (updates: Partial<WizardFormState>) => void) {
    const { data: curriculum, isLoading, isError, refetch } = useCurriculum()

    const gradeLevels = useMemo(() => {
        if (!curriculum?.gradeLevels) return []
        return [...curriculum.gradeLevels].filter((g) => g.isActive !== false).sort((a, b) => a.order - b.order)
    }, [curriculum?.gradeLevels])

    const areas = useMemo(() => {
        if (!curriculum?.areas) return []
        return [...curriculum.areas]
            .sort((a, b) => a.order - b.order)
            .map((area) => ({
                ...area,
                subjects: [...(area.subjects || [])].filter((s) => s.isActive !== false).sort((a, b) => a.order - b.order),
            }))
    }, [curriculum?.areas])

    const selectedArea = useMemo(() => areas.find((a) => a.id === formData.areaId) || areas[0], [areas, formData.areaId])
    const availableSubjects = useMemo(() => selectedArea?.subjects || [], [selectedArea])

    const selectedSubject = useMemo(() => {
        if (formData.subjectId) {
            for (const area of areas) {
                const found = area.subjects.find((s) => s.id === formData.subjectId)
                if (found) return found
            }
        }
        return availableSubjects[0] || null
    }, [areas, formData.subjectId, availableSubjects])

    const selectedGrade = useMemo(() => gradeLevels.find((g) => g.id === formData.gradeLevelId), [gradeLevels, formData.gradeLevelId])

    // Mientras el docente no elija un emoji, se ajusta solo a la materia (o al nombre) que va escribiendo.
    function suggestedIcon(text?: string | null): Partial<WizardFormState> {
        if (formData.isIconManuallyEdited) return {}
        const id = suggestClassEmojiId(text)
        return id ? { iconId: id } : {}
    }

    function handleAreaChange(newAreaId: string) {
        const targetArea = areas.find((a) => a.id === newAreaId)
        const firstSubject = targetArea?.subjects[0]
        onChange({
            areaId: newAreaId,
            subjectId: firstSubject?.id || "",
            ...suggestedIcon(firstSubject?.name ?? targetArea?.name),
            ...(!formData.isNameManuallyEdited && {
                name: firstSubject?.name ? `${firstSubject.name} ${formData.courseIdentifier || selectedGrade?.shortCode || ""}`.trim() : formData.name,
            }),
        })
    }

    function handleSubjectChange(newSubjectId: string) {
        const target = availableSubjects.find((s) => s.id === newSubjectId)
        onChange({
            subjectId: newSubjectId,
            ...suggestedIcon(target?.name),
            ...(!formData.isNameManuallyEdited && target && { name: `${target.name} ${formData.courseIdentifier || selectedGrade?.shortCode || ""}`.trim() }),
        })
    }

    function handleGradeChange(gradeId: string) {
        const grade = gradeLevels.find((g) => g.id === gradeId)
        onChange({
            gradeLevelId: gradeId,
            ...(!formData.isNameManuallyEdited && selectedSubject && { name: `${selectedSubject.name} ${formData.courseIdentifier || grade?.shortCode || ""}`.trim() }),
        })
    }

    function handleGroupChange(value: string) {
        onChange({
            courseIdentifier: value,
            ...(!formData.isNameManuallyEdited && selectedSubject && { name: `${selectedSubject.name} ${value.trim() || selectedGrade?.shortCode || ""}`.trim() }),
        })
    }

    return {
        isLoading,
        isError,
        refetch,
        gradeLevels,
        areas,
        selectedArea,
        availableSubjects,
        selectedSubject,
        selectedGrade,
        suggestedIcon,
        handleAreaChange,
        handleSubjectChange,
        handleGradeChange,
        handleGroupChange,
    }
}
