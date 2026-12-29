"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListPageTemplate } from "@/components/application/layouts"
import { StepEvaluation } from "@/components/application/modals/new-class/steps/step-evaluation"
import { useAcademicStructure, useSetUpAcademicStructure } from "@/hooks/academic/use-academic-structure"
import {
    STEPS,
    clearDraft,
    firstBrokenStep,
    goToStep,
    loadDraft,
    newDraft,
    saveDraft,
    stepProblem,
    toPayload,
    type StructureDraft,
} from "@/lib/academic-structure/draft"
import { chosenGrades } from "@/lib/academic-structure/plan"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useAcademicYearStore } from "@/store/academic-year-store"
import type { AcademicStructure } from "@/types/academic-structure"
import { StepCourses } from "./step-courses"
import { StepGrades } from "./step-grades"
import { StepPlan } from "./step-plan"
import { StepReview } from "./step-review"
import { StepYear } from "./step-year"

/** Asistente «Estructura académica»: el colegio arma su año, grados, plan de estudios, cursos y escala, y lo crea todo junto. */
export function StructureSetup() {
    const { nanoId } = useParams<{ nanoId: string }>()
    const { data, error, refetch, workspaceId, canManage } = useAcademicStructure()

    if (!canManage || data?.isSetUp || error)
        return (
            <ListPageTemplate title="Estructura académica" className="max-w-4xl">
                <div className="space-y-4 rounded-lg border border-border bg-card p-6 text-sm text-foreground">
                    <p>
                        {error
                            ? getApiErrorMessage(error)
                            : data?.isSetUp
                              ? "Tu colegio ya tiene su estructura. Cámbiala cuando quieras desde Académico."
                              : "Solo el propietario o un administrador del colegio puede armar la estructura académica."}
                    </p>
                    {error ? (
                        <Button variant="outline" onClick={() => refetch()}>
                            Intentar de nuevo
                        </Button>
                    ) : (
                        <Button variant="outline" asChild>
                            <Link href={canManage ? `/w/${nanoId}/academic/courses` : `/w/${nanoId}`}>{canManage ? "Ver los cursos" : "Volver al inicio"}</Link>
                        </Button>
                    )}
                </div>
            </ListPageTemplate>
        )

    if (!data || !workspaceId)
        return (
            <ListPageTemplate title="Estructura académica" className="max-w-4xl">
                <Skeleton className="h-72 w-full rounded-lg" />
            </ListPageTemplate>
        )

    return <Wizard key={workspaceId} structure={data} workspaceId={workspaceId} nanoId={nanoId} />
}

function Wizard({ structure, workspaceId, nanoId }: { structure: AcademicStructure; workspaceId: string; nanoId: string }) {
    const router = useRouter()
    const setUp = useSetUpAcademicStructure()
    const [draft, setDraft] = useState<StructureDraft>(() => loadDraft(workspaceId, structure) ?? newDraft(structure, new Date()))
    const { step } = draft
    const problem = stepProblem(draft, step)
    const isLast = step === STEPS.length - 1
    const isBusy = setUp.isPending || setUp.isSuccess

    useEffect(() => {
        if (!isBusy) saveDraft(workspaceId, draft)
    }, [workspaceId, draft, isBusy])

    const change = (patch: Partial<StructureDraft>) => setDraft((d) => ({ ...d, ...patch }))
    const goTo = (target: number) => setDraft((d) => goToStep(d, target))

    const next = async () => {
        if (!isLast) return goTo(step + 1)
        // Cambiar un paso anterior pudo dejar algo pendiente en otro.
        const broken = firstBrokenStep(draft)
        if (broken >= 0) return goTo(broken)
        try {
            const result = await setUp.mutateAsync(toPayload(draft))
            clearDraft(workspaceId)
            useAcademicYearStore.getState().setSelectedYearId(result.academicYearId)
            sileo.success({ title: "Creamos la estructura", description: `Creamos ${result.courses} cursos y ${result.classes} clases sin docente. El año ${result.academicYearName} queda en planeación.` })
            router.push(`/w/${nanoId}/academic/courses`)
        } catch (err) {
            sileo.error({ title: "No pudimos crear la estructura", description: getApiErrorMessage(err) })
        }
    }

    return (
        <ListPageTemplate key={step} title={STEPS[step]!.title} description={STEPS[step]!.description} className="max-w-4xl">
            <div className="space-y-2">
                <p className="text-xs text-muted-foreground">
                    Estructura académica · Paso {step + 1} de {STEPS.length}
                </p>
                <nav aria-label="Pasos" className="flex gap-1.5">
                    {STEPS.map((s, i) => (
                        <button
                            key={s.title}
                            type="button"
                            title={s.title}
                            aria-label={`Paso ${i + 1}: ${s.title}`}
                            aria-current={i === step ? "step" : undefined}
                            disabled={i > draft.furthest || isBusy}
                            onClick={() => goTo(i)}
                            className="flex-1 cursor-pointer rounded-lg py-1.5 outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-default"
                        >
                            <span className={`block h-1 rounded-lg ${i <= step ? "bg-primary" : "bg-muted"}`} />
                        </button>
                    ))}
                </nav>
            </div>

            {step === 0 && <StepYear year={draft.year} openYears={structure.years} onChange={(year) => change({ year })} />}
            {step === 1 && <StepGrades grades={draft.grades} areas={draft.areas} onChange={change} />}
            {step === 2 && <StepPlan areas={draft.areas} grades={draft.grades} onChange={(areas) => change({ areas })} />}
            {step === 3 && <StepCourses courses={draft.courses} grades={chosenGrades(draft.grades)} onChange={(courses) => change({ courses })} />}
            {step === 4 && (
                <StepEvaluation
                    audience="school"
                    formData={draft.scale}
                    onChange={(scale) => setDraft((d) => ({ ...d, scale: { ...d.scale, ...scale } }))}
                />
            )}
            {step === 5 && <StepReview draft={draft} onEdit={goTo} />}

            {problem && (
                <p role="alert" className="text-sm text-destructive">
                    {problem}
                </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                <Button variant="outline" onClick={() => goTo(step - 1)} disabled={step === 0 || isBusy}>
                    Atrás
                </Button>
                <p className="text-xs text-muted-foreground">Puedes salir y seguir después en este mismo navegador.</p>
                <Button onClick={next} disabled={Boolean(problem) || isBusy}>
                    {isBusy && <Loader2 className="size-4 animate-spin" />}
                    {isLast ? "Crear mi colegio" : "Continuar"}
                </Button>
            </div>
        </ListPageTemplate>
    )
}
