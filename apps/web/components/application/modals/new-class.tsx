"use client"

import { suggestClassEmojiId } from "@/lib/icon-catalog/emoji-suggest"
import { X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import React, { useState, useEffect, useMemo, useCallback } from "react"
import { Dialog, DialogContent, DialogTitle } from "@workspace/ui/components/dialog"
import { useModalStore } from "@/store/modal-store"
import { useCreateClass } from "@/hooks/classes/use-create-class"
import { useCurriculum } from "@/hooks/curriculum/use-curriculum"
import { lenioPalette } from "@/lib/palette"
import { getApiErrorMessage, getApiErrorTitle } from "@/lib/api/translator"
import { ApiError } from "@/lib/api/errors"
import { sileo } from "sileo"
import { Clase } from "@/types/classes"

import { WizardFormState, DEFAULT_PERFORMANCE_LEVELS, DEFAULT_EVALUATION_CATEGORIES } from "./new-class/types"
import { WizardMobileProgress, WizardSidebar } from "./new-class/wizard-sidebar"
import { WizardFooter } from "./new-class/wizard-footer"
import { StepCurricular } from "./new-class/steps/step-curricular"
import { StepClassData } from "./new-class/steps/step-class-data"
import { StepStyle } from "./new-class/steps/step-style"
import { randomClassStyle } from "./new-class/class-style"
import { StepPeriods } from "./new-class/steps/step-periods"
import { parseWeight, validatePeriods } from "./new-class/periods-utils"
import { StepEvaluation } from "./new-class/steps/step-evaluation"
import { StepReview } from "./new-class/steps/step-review"
import { StepSuccess } from "./new-class/steps/step-success"
import { descriptorsFromLevels, saveInitialPeriodDescriptors } from "./new-class/initial-descriptors"
import { useActiveAcademicYear } from "@/hooks/academic/use-academic-years"

const CURRENT_YEAR = new Date().getFullYear()

/** Estado inicial del asistente. El color y el ícono llegan escogidos al azar; el docente puede cambiarlos en el paso de estilo. */
function createInitialFormState(): WizardFormState {
    return {
        // Paso 1
        gradeLevelId: "",
        areaId: "",
        subjectId: "",
        courseIdentifier: "",
        name: "",
        academicYear: CURRENT_YEAR,
        academicYearId: "",
        description: "",
        ...randomClassStyle(),
        isNameManuallyEdited: false,
        isIconManuallyEdited: false,
        schedules: [],
        classroom: "",

        // Paso 2: periodos que define el docente (sin valores por defecto)
        periods: [],

        // Paso 3
        evaluationType: "quantitative",
        minGrade: 1.0,
        maxGrade: 5.0,
        passingGrade: 3.0,
        decimalPlaces: 1,
        roundingMethod: "standard",
        performanceLevels: DEFAULT_PERFORMANCE_LEVELS,
        evaluationCategories: DEFAULT_EVALUATION_CATEGORIES,
        useInstitutionalConfig: true,
    }
}

export function NewClassModal() {
    const type = useModalStore((s) => s.type)
    const close = useModalStore((s) => s.close)
    const isOpen = type === "new-class"

    const { years } = useActiveAcademicYear()
    const { data: curriculum } = useCurriculum()
    const createClass = useCreateClass()
    const isSubmitting = createClass.isPending

    const [currentStep, setCurrentStep] = useState<number>(1)
    const [maxVisitedStep, setMaxVisitedStep] = useState<number>(1)
    const [formData, setFormData] = useState<WizardFormState>(createInitialFormState)
    const [fieldErrors, setFieldErrors] = useState<Record<string, string | undefined>>({})
    const [createdClass, setCreatedClass] = useState<Clase | null>(null)
    const [isSuccess, setIsSuccess] = useState<boolean>(false)
    const [showPeriodErrors, setShowPeriodErrors] = useState<boolean>(false)

    // Form updater helper
    const updateFormData = useCallback((updates: Partial<WizardFormState>) => {
        setFormData((prev) => ({ ...prev, ...updates }))
    }, [])

    // Preselección inteligente inicial cuando el currículo carga
    useEffect(() => {
        if (!isOpen) return

        // Si el espacio tiene un solo año escolar se selecciona solo; con varios elige el usuario.
        const defaultYear = years.length === 1 ? years[0] : null

        if (defaultYear && !formData.academicYearId) {
            updateFormData({
                academicYearId: defaultYear.id,
                academicYear: defaultYear.yearNumber,
            })
        }

        let resolvedGradeShortCode = curriculum?.gradeLevels?.find((g) => g.id === formData.gradeLevelId)?.shortCode || ""

        if (curriculum?.gradeLevels?.length && !formData.gradeLevelId) {
            const defaultGrade = curriculum.gradeLevels.find((g) => g.shortCode === "6°" || g.shortCode === "10°") || curriculum.gradeLevels[0]
            if (defaultGrade) {
                resolvedGradeShortCode = defaultGrade.shortCode || defaultGrade.name || ""
                // eslint-disable-next-line react-hooks/set-state-in-effect -- preselecciona el grado sugerido al cargar el currículo
                updateFormData({ gradeLevelId: defaultGrade.id })
            }
        }

        if (curriculum?.areas?.length && !formData.areaId) {
            const firstArea = curriculum.areas.find((a) => a.subjects && a.subjects.length > 0) || curriculum.areas[0]
            if (firstArea) {
                const firstSubj = firstArea.subjects?.[0]
                updateFormData({
                    areaId: firstArea.id,
                    subjectId: firstSubj?.id || "",
                    ...(!formData.isIconManuallyEdited && suggestClassEmojiId(firstSubj?.name) && { iconId: suggestClassEmojiId(firstSubj?.name)! }),
                    ...(!formData.isNameManuallyEdited &&
                        firstSubj && {
                            name: `${firstSubj.name} ${resolvedGradeShortCode}`.trim(),
                        }),
                })
            }
        }
    }, [
        curriculum,
        isOpen,
        formData.gradeLevelId,
        formData.areaId,
        formData.isNameManuallyEdited,
        formData.isIconManuallyEdited,
        formData.academicYearId,
        years,
        updateFormData,
    ])

    // Resolver materias y áreas para el payload
    const selectedArea = useMemo(() => {
        return curriculum?.areas?.find((a) => a.id === formData.areaId) || null
    }, [curriculum?.areas, formData.areaId])

    // eslint-disable-next-line react-hooks/preserve-manual-memoization -- la búsqueda recorre todas las áreas para ubicar la asignatura
    const selectedSubject = useMemo(() => {
        if (!curriculum?.areas) return null
        for (const area of curriculum.areas) {
            const found = area.subjects.find((s) => s.id === formData.subjectId)
            if (found) return found
        }
        return null
    }, [curriculum?.areas, formData.subjectId])

    const selectedColor = useMemo(() => {
        return lenioPalette.find((c) => c.id === formData.paletteId) || lenioPalette[0]
    }, [formData.paletteId])
    const colorHex = selectedColor?.hex ?? lenioPalette[0]?.hex ?? ""

    // Resetear todo el wizard
    const handleReset = useCallback(() => {
        setFormData(createInitialFormState())
        setCurrentStep(1)
        setMaxVisitedStep(1)
        setFieldErrors({})
        setCreatedClass(null)
        setIsSuccess(false)
        setShowPeriodErrors(false)
    }, [])

    // Cerrar el wizard
    const handleClose = useCallback(() => {
        if (isSubmitting) return
        handleReset()
        close()
    }, [isSubmitting, handleReset, close])

    // Cerrar con Escape
    useEffect(() => {
        function handleKeyDown(e: KeyboardEvent) {
            if (e.key === "Escape" && isOpen && !isSubmitting) {
                handleClose()
            }
        }
        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [isOpen, isSubmitting, handleClose])

    // Limpiar estado automáticamente si se cierra el modal
    useEffect(() => {
        if (!isOpen) {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- limpia el wizard al cerrar el modal
            handleReset()
        }
    }, [isOpen, handleReset])

    // Lo mínimo que debe tener cada paso para poder continuar; el botón se bloquea hasta entonces.
    const isStepComplete = (step: number): boolean => {
        if (step === 1) return Boolean(formData.academicYearId && formData.gradeLevelId && formData.subjectId)
        if (step === 2) return Boolean(formData.name.trim())
        if (step === 3) return validatePeriods(formData.periods).isValid
        if (step === 4) {
            return formData.minGrade < formData.maxGrade && formData.passingGrade > formData.minGrade && formData.passingGrade <= formData.maxGrade
        }
        return true
    }

    // Validación por paso
    const validateStep = (step: number, notify = false): boolean => {
        const errors: Record<string, string | undefined> = {}

        if (step === 1) {
            if (!formData.academicYearId) {
                errors.academicYearId = "Debes seleccionar o crear un año escolar antes de crear la clase."
            }
            if (!formData.gradeLevelId) {
                errors.gradeLevelId = "Debes seleccionar un grado escolar."
            }
            if (!formData.subjectId) {
                errors.subjectId = "Debes seleccionar una asignatura."
            }

            if (Object.keys(errors).length > 0) {
                setFieldErrors((prev) => ({ ...prev, ...errors }))
                if (notify || currentStep !== 1) {
                    const firstMsg = Object.values(errors).filter(Boolean)[0]
                    sileo.error({
                        title: "Datos curriculares incompletos",
                        description: firstMsg || "Por favor completa el año escolar, el grado y la asignatura.",
                        duration: 5000,
                    })
                    setCurrentStep(1)
                }
                return false
            }
        }

        if (step === 2) {
            if (!formData.name.trim()) {
                errors.name = "El nombre de la clase es obligatorio."
                setFieldErrors((prev) => ({ ...prev, ...errors }))
                if (notify || currentStep !== 2) {
                    sileo.error({ title: "Falta el nombre", description: errors.name, duration: 5000 })
                    setCurrentStep(2)
                }
                return false
            }
        }

        if (step === 3) {
            const periodsValidation = validatePeriods(formData.periods)
            if (!periodsValidation.isValid) {
                setShowPeriodErrors(true)
                setCurrentStep(3)
                const firstError =
                    periodsValidation.empty ??
                    periodsValidation.total ??
                    Object.values(periodsValidation.byPeriod)
                        .flatMap((e) => Object.values(e))
                        .find(Boolean)
                sileo.error({
                    title: "Revisa los periodos",
                    description: firstError || "Completa los periodos de la clase.",
                    duration: 5000,
                })
                return false
            }
        }

        if (step === 4) {
            if (formData.minGrade >= formData.maxGrade) {
                setCurrentStep(4)
                sileo.error({
                    title: "Escala inválida",
                    description: "La nota mínima debe ser menor a la nota máxima.",
                    duration: 5000,
                })
                return false
            }
            if (formData.passingGrade <= formData.minGrade || formData.passingGrade > formData.maxGrade) {
                setCurrentStep(4)
                sileo.error({
                    title: "Nota aprobatoria inválida",
                    description: "La nota mínima aprobatoria debe estar dentro del rango de la escala.",
                    duration: 5000,
                })
                return false
            }
        }

        setFieldErrors(errors)
        return Object.keys(errors).length === 0
    }

    // Avanzar de paso
    function handleNext() {
        if (!validateStep(currentStep, true)) return
        const next = currentStep + 1
        setCurrentStep(next)
        setMaxVisitedStep((prev) => Math.max(prev, next))
    }

    // Retroceder de paso
    function handleBack() {
        if (currentStep === 1) {
            handleClose()
        } else {
            setCurrentStep((prev) => prev - 1)
        }
    }

    // Salto directo a un paso
    function handleJumpToStep(targetStep: number) {
        if (targetStep < currentStep || validateStep(currentStep, true)) {
            setCurrentStep(targetStep)
            setMaxVisitedStep((prev) => Math.max(prev, targetStep))
        }
    }

    // Envío final: creación de la clase con los periodos que definió el docente
    async function handleCreate() {
        if (![1, 2, 3, 4].every((step) => validateStep(step, true))) return

        try {
            // Mapeo de categorías de evaluación
            const evaluationCategoriesPayload = (
                formData.evaluationCategories?.length ? formData.evaluationCategories : DEFAULT_EVALUATION_CATEGORIES
            ).map((c) => ({
                name: c.name,
                weightPercentage: Number(c.weightPercentage),
                colorHex: c.colorHex,
                dropLowestScore: Boolean(c.dropLowestScore),
            }))

            // Mapeo de niveles de desempeño
            const performanceLevelsPayload = formData.performanceLevels
                .map((lvl) => {
                    const isPassing =
                        lvl.isPassing !== undefined
                            ? lvl.isPassing
                            : lvl.minGrade >= formData.passingGrade || !lvl.name.toLowerCase().includes("bajo")

                    const shortCode =
                        lvl.shortCode ||
                        (lvl.name.toLowerCase().includes("superior")
                            ? "SUP"
                            : lvl.name.toLowerCase().includes("alto")
                              ? "ALT"
                              : lvl.name.toLowerCase().includes("básico") || lvl.name.toLowerCase().includes("basico")
                                ? "BAS"
                                : lvl.name.toLowerCase().includes("bajo")
                                  ? "BAJ"
                                  : lvl.name.length >= 3
                                    ? lvl.name.slice(0, 3).toUpperCase()
                                    : null)

                    return {
                        name: lvl.name,
                        shortCode,
                        minScore: Number(lvl.minGrade),
                        maxScore: Number(lvl.maxGrade),
                        isPassing,
                        colorHex: lvl.colorHex,
                        description: lvl.description?.trim() || null,
                    }
                })
                .sort((a, b) => a.minScore - b.minScore)

            // Solo se guardan los días que ya tienen hora de inicio y de fin.
            const completeSchedules = (formData.schedules ?? []).filter((s) => s.horaInicio && s.horaFin)

            // 1. Crear la clase referenciando los IDs existentes del catálogo en BD (sin duplicar)
            const resultClase = await createClass.mutateAsync({
                name: formData.name.trim(),
                gradeLevelId: formData.gradeLevelId,
                areaId: formData.areaId || null,
                subjectId: formData.subjectId || null,
                newAreaName: null,
                newSubjectName: null,
                courseIdentifier: formData.courseIdentifier.trim() || null,
                academicYear: formData.academicYear,
                academicYearPublicId: formData.academicYearId || null,
                description: formData.description.trim() || null,
                paletteId: formData.paletteId,
                colorHex,
                iconId: formData.iconId,
                icon: formData.iconId,
                structureType: "custom",
                periods: formData.periods.map((p, index) => ({
                    name: p.name.trim(),
                    periodNumber: index + 1,
                    weightPercentage: parseWeight(p.weightPercentage) ?? 0,
                    startDate: p.startDate || null,
                    endDate: p.endDate || null,
                })),
                evaluationType: formData.evaluationType,
                minGrade: Number(formData.minGrade),
                maxGrade: Number(formData.maxGrade),
                passingGrade: Number(formData.passingGrade),
                decimalPlaces: Number(formData.decimalPlaces ?? 1),
                roundingMethod: formData.roundingMethod || "standard",
                evaluationCategories: evaluationCategoriesPayload,
                performanceLevels: performanceLevelsPayload,
                horario: completeSchedules.length > 0 ? completeSchedules : null,
                schedules: completeSchedules.length > 0 ? completeSchedules : null,
                lugar: formData.classroom?.trim() || null,
            })

            // Los descriptores de desempeño escritos en la escala quedan como punto de partida de cada periodo.
            const createdId = resultClase?.id
            if (createdId) await saveInitialPeriodDescriptors(String(createdId), descriptorsFromLevels(formData.performanceLevels))

            setCreatedClass(resultClase)
            setIsSuccess(true)

            sileo.success({
                title: "¡Clase creada exitosamente!",
                description: `Se preparó el espacio pedagógico para "${formData.name}".`,
                duration: 5000,
                fill: "black",
                styles: {
                    title: "text-white!",
                    description: "text-white/75!",
                },
            })
        } catch (err: any) {
            console.error("Error al crear la clase:", err)
            const errCode = err?.code || err?.data?.code || err?.data?.title
            const isDuplicate =
                err?.status === 409 ||
                errCode === "Class.DuplicateCourseIdentifier" ||
                /duplicate|ya existe/i.test(err?.message || "") ||
                /duplicate|ya existe/i.test(err?.detail || "")

            if (isDuplicate) {
                const duplicateMsg = "Ya existe una clase con este grupo/paralelo para este grado en el año seleccionado."
                setFieldErrors((prev) => ({
                    ...prev,
                    courseIdentifier: duplicateMsg,
                }))
                setCurrentStep(1)
                sileo.error({
                    title: "Curso o paralelo duplicado",
                    description: duplicateMsg,
                    duration: 6000,
                })
                return
            }

            const title = getApiErrorTitle(err, "Error al crear la clase")
            const message = getApiErrorMessage(err, "No se pudo crear la clase. Revisa la información e intenta nuevamente.")

            // Errores de periodos del backend (Class.Period*): el mensaje ya viene en español
            // y con el dato útil; se lleva al docente al paso donde se corrigen.
            if (typeof errCode === "string" && errCode.startsWith("Class.Period")) {
                setShowPeriodErrors(true)
                setCurrentStep(3)
                sileo.error({
                    title: "Revisa los periodos",
                    description: message,
                    duration: 7000,
                })
                return
            }
            sileo.error({
                title: title || "Error al crear la clase",
                description: message,
                duration: 7000,
            })
        }
    }

    return (
        <Dialog
            open={isOpen}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) handleClose()
            }}
        >
            <DialogContent
                showGlow
                showCloseButton={false}
                onInteractOutside={(e) => e.preventDefault()}
                className="flex h-[min(46rem,calc(100svh-2rem))] w-[calc(100%-2rem)] max-w-none flex-row gap-0 overflow-hidden p-0 select-text sm:max-w-5xl"
            >
                <DialogTitle className="sr-only">Crear nueva clase</DialogTitle>
                <WizardSidebar
                    currentStep={isSuccess ? 7 : currentStep}
                    maxAllowedStep={maxVisitedStep}
                    onStepClick={!isSuccess ? handleJumpToStep : undefined}
                />

                <div className="relative flex min-w-0 flex-1 flex-col">
                    <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        onClick={handleClose}
                        title="Cerrar (Esc)"
                        className="absolute top-3 right-3 z-10 text-muted-foreground"
                    >
                        <X className="size-4" />
                        <span className="sr-only">Cerrar</span>
                    </Button>
                    {!isSuccess && <WizardMobileProgress currentStep={currentStep} />}

                    {/* Scrollable Center Body */}
                    <main className="flex-1 overflow-x-hidden overflow-y-auto px-6 py-6 sm:px-8">
                        {isSuccess ? (
                            <StepSuccess createdClass={createdClass} formData={formData} onReset={handleReset} onClose={handleClose} />
                        ) : (
                            <>
                                {currentStep === 1 && (
                                    <div className="animate-in duration-300 fade-in slide-in-from-right-4">
                                        <StepCurricular formData={formData} onChange={updateFormData} fieldErrors={fieldErrors} />
                                    </div>
                                )}

                                {currentStep === 2 && (
                                    <div className="animate-in duration-300 fade-in slide-in-from-right-4">
                                        <StepClassData formData={formData} onChange={updateFormData} fieldErrors={fieldErrors} />
                                    </div>
                                )}

                                {currentStep === 3 && (
                                    <div className="animate-in duration-300 fade-in slide-in-from-right-4">
                                        <StepPeriods
                                            formData={formData}
                                            onChange={updateFormData}
                                            showErrors={showPeriodErrors || formData.periods.length > 0}
                                        />
                                    </div>
                                )}

                                {currentStep === 4 && (
                                    <div className="animate-in duration-300 fade-in slide-in-from-right-4">
                                        <StepEvaluation formData={formData} onChange={updateFormData} />
                                    </div>
                                )}

                                {currentStep === 5 && (
                                    <div className="animate-in duration-300 fade-in slide-in-from-right-4">
                                        <StepStyle formData={formData} onChange={updateFormData} />
                                    </div>
                                )}

                                {currentStep === 6 && (
                                    <div className="animate-in duration-300 fade-in slide-in-from-right-4">
                                        <StepReview formData={formData} onJumpToStep={handleJumpToStep} />
                                    </div>
                                )}
                            </>
                        )}
                    </main>

                    {/* Bottom Fixed Footer */}
                    {!isSuccess && (
                        <WizardFooter
                            currentStep={currentStep}
                            totalSteps={6}
                            onBack={handleBack}
                            onNext={handleNext}
                            onSubmit={handleCreate}
                            isSubmitting={isSubmitting}
                            canContinue={currentStep === 6 ? [1, 2, 3, 4].every(isStepComplete) : isStepComplete(currentStep)}
                        />
                    )}
                </div>
            </DialogContent>
        </Dialog>
    )
}
