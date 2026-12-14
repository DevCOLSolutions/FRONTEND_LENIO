"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Check, CheckCircle2, Loader2, Printer, RotateCcw } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { ListEmptyState } from "@/components/application/layouts"
import { FillContext, type FillContextValue } from "@/components/application/builderTemplates/renderer/fill-context"
import TemplatePaper from "@/components/application/builderTemplates/renderer/template-paper"
import { useTemplateVersions } from "@/hooks/builderTemplate/use-template-versions"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import { formatDate } from "@/lib/dateFormat"
import { usePlan, useUpdatePlan } from "@/hooks/planning/use-class-planning"
import { useToday } from "@/hooks/use-today"
import { useAuthStore } from "@/store/auth-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useClaseStore } from "@/store/class-store"
import type { TemplateFieldValueData } from "@/types/builderTemplate/template-instance"
import type { TemplateVariable } from "@/types/builderTemplate/template-variable"
import type { ClassPlan } from "@/types/planning"
import { PlanStatusBadge } from "./plan-status-badge"

const AUTOSAVE_MS = 600

type SaveState = "saved" | "saving"

/** Valor de cada variable del formato según de dónde sale (docente, clase, periodo, institución, fecha). */
function resolvePlanVariables(
    variables: TemplateVariable[],
    context: { teacher: string; className: string; institution: string; period: string; today: string }
) {
    const result: Record<string, string> = {}
    for (const variable of variables) {
        switch (variable.fuente) {
            case "docente":
                result[variable.key] = context.teacher
                break
            case "curso":
                result[variable.key] = context.className
                break
            case "institucion":
                result[variable.key] = context.institution
                break
            case "periodo":
                result[variable.key] = context.period
                break
            case "fecha":
                result[variable.key] = context.today
                break
            default:
                break
        }
    }
    return result
}

export function PlanFillContainer({ planId }: { planId: string }) {
    const { nanoId, claseId } = useParams<{ nanoId: string; claseId: string }>()
    const backHref = `/w/${nanoId}/classes/${claseId}/planning`
    const clase = useClaseStore((s) => s.active)
    const classId = clase?.id || clase?.nanoId || claseId
    const { data: plan, isLoading } = usePlan(classId, planId)
    const { data: gradingSetup } = useClassGradingSetup(classId)
    const user = useAuthStore((s) => s.user)
    const workspace = useWorkspaceStore((s) => s.active)
    const today = useToday()

    if (isLoading) {
        return <Skeleton className="mx-auto h-96 w-full max-w-3xl rounded-lg" />
    }

    if (!plan) {
        return (
            <ListEmptyState
                illustration={<ArrowLeft className="size-10" />}
                title="No encontramos esta planeación"
                description="Puede que se haya eliminado. Vuelve a la lista para elegir otra."
                action={
                    <Button asChild variant="outline" className="h-10 px-5 text-sm">
                        <Link href={backHref}>Volver a Planeación</Link>
                    </Button>
                }
            />
        )
    }

    const periodName = (gradingSetup?.academicPeriods ?? []).find((p) => p.id === plan.periodId)?.name ?? null

    return (
        <PlanEditor
            // Si cambia de planeación se vuelve a montar con el estado limpio.
            key={plan.id}
            plan={plan}
            classId={classId}
            periodName={periodName}
            backHref={backHref}
            context={{
                teacher: user?.name ?? "",
                className: clase?.nombre ?? "",
                institution: workspace?.name ?? "",
                period: periodName ?? "",
                today: formatDate(today),
            }}
        />
    )
}

interface PlanEditorProps {
    plan: ClassPlan
    classId: string
    periodName: string | null
    backHref: string
    context: Parameters<typeof resolvePlanVariables>[1]
}

function PlanEditor({ plan, classId, periodName, backHref, context }: PlanEditorProps) {
    const updatePlan = useUpdatePlan(classId, plan.id)
    const { data: versionsData } = useTemplateVersions(plan.templateId)
    const [values, setValues] = useState<Record<string, TemplateFieldValueData>>(plan.values)
    const [status, setStatus] = useState(plan.status)
    const [saveState, setSaveState] = useState<SaveState>("saved")
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const pending = useRef<Record<string, TemplateFieldValueData> | null>(null)

    const version = useMemo(() => versionsData?.items.find((v) => v.id === plan.versionId) ?? null, [versionsData, plan.versionId])

    const flush = useCallback(() => {
        if (timer.current) clearTimeout(timer.current)
        timer.current = null
        if (!pending.current) return
        const toSave = pending.current
        pending.current = null
        updatePlan.mutate(
            { values: toSave, status: "en_progreso" },
            { onSuccess: () => setSaveState(pending.current ? "saving" : "saved") }
        )
    }, [updatePlan])

    // Si se sale de la pantalla con cambios sin guardar, se guardan al desmontar.
    const flushRef = useRef(flush)
    useEffect(() => {
        flushRef.current = flush
    }, [flush])
    useEffect(() => () => flushRef.current(), [])

    const setValue = useCallback(
        (nodeId: string, value: TemplateFieldValueData) => {
            setValues((prev) => {
                const next = { ...prev, [nodeId]: value }
                pending.current = next
                return next
            })
            setStatus((s) => (s === "pendiente" ? "en_progreso" : s))
            setSaveState("saving")
            if (timer.current) clearTimeout(timer.current)
            timer.current = setTimeout(flush, AUTOSAVE_MS)
        },
        [flush]
    )

    const finished = status === "finalizada"
    const toggleFinished = () => {
        flush()
        const next = finished ? "en_progreso" : "finalizada"
        setStatus(next)
        updatePlan.mutate({ status: next })
    }

    const fill: FillContextValue = useMemo(
        () => ({
            values,
            setValue,
            readOnly: finished,
            variables: resolvePlanVariables(version?.variables ?? [], context),
        }),
        [values, setValue, finished, version, context]
    )

    if (!version) {
        return (
            <ListEmptyState
                illustration={<ArrowLeft className="size-10" />}
                title="El formato de esta planeación ya no existe"
                description="Se eliminó o se reemplazó. Puedes volver a la lista y crear una planeación nueva."
                action={
                    <Button asChild variant="outline" className="h-10 px-5 text-sm">
                        <Link href={backHref}>Volver a Planeación</Link>
                    </Button>
                }
            />
        )
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 print:hidden">
                <Button asChild variant="ghost" className="-ml-3 h-10 gap-2 px-3 text-sm text-muted-foreground">
                    <Link href={backHref}>
                        <ArrowLeft className="size-4" />
                        Planeaciones
                    </Link>
                </Button>
                <div className="flex min-w-0 flex-1 items-center gap-3">
                    <h2 className="truncate font-heading text-lg font-semibold text-foreground">{plan.title}</h2>
                    <PlanStatusBadge status={status} />
                    {periodName && <span className="text-sm text-muted-foreground">{periodName}</span>}
                </div>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
                    {saveState === "saving" ? (
                        <>
                            <Loader2 className="size-3.5 animate-spin" /> Guardando…
                        </>
                    ) : (
                        <>
                            <Check className="size-3.5" /> Guardado
                        </>
                    )}
                </span>
                <Button type="button" variant="outline" className="h-10 gap-2 px-4 text-sm" onClick={() => window.print()}>
                    <Printer className="size-4" />
                    Imprimir / PDF
                </Button>
                <Button type="button" className="h-10 gap-2 px-4 text-sm" onClick={toggleFinished}>
                    {finished ? <RotateCcw className="size-4" /> : <CheckCircle2 className="size-4" />}
                    {finished ? "Reabrir" : "Marcar como finalizada"}
                </Button>
            </div>

            <div
                data-print-area
                className="overflow-x-auto rounded-lg bg-muted/40 p-4 sm:p-8 print:overflow-visible print:bg-white print:p-0"
            >
                <FillContext.Provider value={fill}>
                    {/* w-max + mx-auto: se centra cuando cabe y, si no, se puede desplazar sin recortar el borde izquierdo. */}
                    <div className="mx-auto flex w-max flex-col gap-8 print:gap-0">
                        <TemplatePaper root={version.root} canvas={version.canvas} />
                    </div>
                </FillContext.Provider>
            </div>
        </div>
    )
}
