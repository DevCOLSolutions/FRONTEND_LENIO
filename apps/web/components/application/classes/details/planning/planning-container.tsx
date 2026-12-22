"use client"

import { useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { Button } from "@workspace/ui/components/button"
import { Tabs, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { PlanningIcon } from "@/components/application/icons/planning-icon"
import { ListEmptyState } from "@/components/application/layouts"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import {
    useClassPlanningTemplate,
    useClassPlans,
    usePlanningFormats,
    useSetClassPlanningTemplate,
    useStartPlan,
} from "@/hooks/planning/use-class-planning"
import { isPeriodActiveDate } from "@/lib/academic-periods"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { planningNotices } from "@/lib/planning-notices"
import type { Clase } from "@/types/classes"
import { ChooseFormatDialog } from "./choose-format-dialog"
import { PlanSheet } from "./plan-sheet"
import { PeriodStart, type PlanningPeriod } from "./period-start"
import { PlanningStart } from "./planning-start"

/** Pestaña Planeación: una hoja por periodo, con el formato de la clase, siempre lista para llenar. */
export function PlanningContainer({ clase }: { clase: Clase }) {
    const { nanoId, claseId } = useParams<{ nanoId: string; claseId: string }>()
    const classId = clase.id || clase.nanoId

    const { data: formats = [], isLoading: loadingFormats } = usePlanningFormats()
    const { data: template, isLoading: loadingTemplate } = useClassPlanningTemplate(classId)
    const { data: plans = [], isLoading: loadingPlans } = useClassPlans(classId)
    const { data: gradingSetup, isLoading: loadingSetup } = useClassGradingSetup(classId)
    const setTemplate = useSetClassPlanningTemplate(classId)
    const startPlan = useStartPlan(classId)

    const [chooseOpen, setChooseOpen] = useState(false)
    const [selected, setSelected] = useState<string | null>(null)
    // Recién eliminadas: aunque sea el periodo en curso, se muestra el estado vacío y no la hoja en blanco
    const [deleted, setDeleted] = useState<string[]>([])
    const [actionsSlot, setActionsSlot] = useState<HTMLDivElement | null>(null)

    const periods = (gradingSetup?.academicPeriods ?? []).filter((p): p is typeof p & { id: string } => Boolean(p.id))
    // En curso: hoy cae en sus fechas y no está cerrado. Es el único que se abre solo.
    const current = periods.find((p) => !p.isClosed && isPeriodActiveDate(p))
    const period = periods.find((p) => p.id === selected) ?? current

    if (loadingFormats || loadingTemplate || loadingPlans || loadingSetup) {
        return <LenioLoader area="planning" />
    }

    const chooseFormat = async (format: DocumentSummary) => {
        try {
            await setTemplate.mutateAsync(format)
            setChooseOpen(false)
            planningNotices.formatChosen(format.nombre)
        } catch (err) {
            planningNotices.formatFailed(err)
        }
    }
    const pendingId = setTemplate.isPending ? setTemplate.variables?.id : null

    // Las planeaciones ya escritas se muestran siempre; elegir formato es el primer paso cuando no hay ninguna.
    if (!template && plans.length === 0) {
        return <PlanningStart formats={formats} pendingId={pendingId} onChoose={chooseFormat} createHref={`/w/${nanoId}/lab?crear=1`} />
    }

    if (periods.length === 0) {
        return (
            <ListEmptyState
                illustration={<PlanningIcon />}
                title="Primero, define los periodos de la clase"
                description="Cada periodo tiene su propia planeación."
                action={
                    <Button asChild className="h-10 px-5 text-sm">
                        <Link href={`/w/${nanoId}/classes/${claseId}/settings?seccion=periods`}>Definir periodos</Link>
                    </Button>
                }
            />
        )
    }

    const startedIds = new Set(plans.flatMap((p) => (p.periodId ? [p.periodId] : [])))
    const start = async (target: PlanningPeriod) => {
        if (!template) return
        try {
            await startPlan.mutateAsync({ templateId: template.id, title: target.name, periodId: target.id })
            setSelected(target.id)
        } catch (err) {
            planningNotices.startFailed(err)
        }
    }
    const periodStart = (list: PlanningPeriod[]) => (
        <PeriodStart
            periods={list}
            startedIds={startedIds}
            pendingId={startPlan.isPending ? startPlan.variables?.periodId : null}
            canStart={Boolean(template)}
            onStart={start}
            onOpen={(target) => setSelected(target.id)}
        />
    )
    const plan = plans.find((p) => p.periodId === period?.id) ?? null

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
                <Tabs value={period?.id ?? ""} onValueChange={setSelected}>
                    <TabsList className="h-10">
                        {periods.map((p) => (
                            <TabsTrigger key={p.id} value={p.id} className="px-4 text-sm">
                                {p.name}
                            </TabsTrigger>
                        ))}
                    </TabsList>
                </Tabs>
                <div className="flex flex-wrap items-center gap-4">
                    <div ref={setActionsSlot} className="flex items-center gap-3" />
                    <p className="text-xs text-muted-foreground">
                        Formato: {template?.nombre ?? "sin elegir"}
                        <button type="button" onClick={() => setChooseOpen(true)} className="ml-2 cursor-pointer text-primary underline-offset-4 hover:underline">
                            Cambiar
                        </button>
                    </p>
                </div>
            </div>

            {!period ? (
                // Aún no empieza ningún periodo: se muestran todos para comenzar el que se quiera
                periodStart(periods)
            ) : !plan && (period.id !== current?.id || deleted.includes(period.id)) ? (
                periodStart([period])
            ) : (
                <PlanSheet
                    // Cada periodo tiene su hoja; al cambiar de formato, las que no se han escrito toman el nuevo
                    key={`${period.id}-${template?.id ?? ""}`}
                    classId={classId}
                    templateId={template?.id ?? null}
                    period={period}
                    plan={plan}
                    actionsSlot={actionsSlot}
                    onDeleted={() => setDeleted((ids) => [...ids, period.id])}
                />
            )}

            <ChooseFormatDialog
                open={chooseOpen}
                onOpenChange={setChooseOpen}
                currentTemplateId={template?.id ?? null}
                pendingId={pendingId}
                onChoose={chooseFormat}
            />
        </div>
    )
}
