"use client"

import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Plus, Trash2 } from "lucide-react"
import { PlanningIcon } from "@/components/application/icons/planning-icon"
import { planningNotices } from "@/lib/planning-notices"
import type { DocumentSummary } from "@/lib/builderTemplate/document-api"
import { PlanningStart } from "./planning-start"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@workspace/ui/components/table"
import { ListEmptyState } from "@/components/application/layouts"
import { Clase } from "@/types/classes"
import type { ClassPlan } from "@/types/planning"
import { formatDate } from "@/lib/dateFormat"
import { useClassGradingSetup } from "@/hooks/evaluations/use-class-grading-setup"
import {
    useClassPlanningTemplate,
    useClassPlans,
    useCreatePlan,
    useDeletePlan,
    usePlanningFormats,
    useSetClassPlanningTemplate,
} from "@/hooks/planning/use-class-planning"
import { ChooseFormatDialog } from "./choose-format-dialog"
import { NewPlanDialog } from "./new-plan-dialog"
import { PlanStatusBadge } from "./plan-status-badge"

/** Pestaña Planeación: el formato de planeación de la clase y las planeaciones que se han diligenciado con él. */
export function PlanningContainer({ clase }: { clase: Clase }) {
    const { nanoId, claseId } = useParams<{ nanoId: string; claseId: string }>()
    const router = useRouter()
    const classId = clase.id || clase.nanoId
    const base = `/w/${nanoId}/classes/${claseId}/planning`

    const { data: formats = [], isLoading: loadingFormats } = usePlanningFormats()
    const { data: template, isLoading: loadingTemplate } = useClassPlanningTemplate(classId)
    const { data: plans = [], isLoading: loadingPlans } = useClassPlans(classId)
    const { data: gradingSetup } = useClassGradingSetup(classId)
    const setTemplate = useSetClassPlanningTemplate(classId)
    const createPlan = useCreatePlan(classId)
    const deletePlan = useDeletePlan(classId)

    const [chooseOpen, setChooseOpen] = useState(false)
    const [newOpen, setNewOpen] = useState(false)
    const [toDelete, setToDelete] = useState<ClassPlan | null>(null)

    const periods = (gradingSetup?.academicPeriods ?? [])
        .filter((p): p is typeof p & { id: string } => Boolean(p.id))
        .map((p) => ({ id: p.id, name: p.name }))

    if (loadingFormats || loadingTemplate || loadingPlans) {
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

    const chooseDialog = (
        <ChooseFormatDialog
            open={chooseOpen}
            onOpenChange={setChooseOpen}
            currentTemplateId={template?.id ?? null}
            pendingId={pendingId}
            onChoose={chooseFormat}
        />
    )

    // Las planeaciones ya hechas se muestran siempre; elegir formato es el primer paso cuando no hay ninguna.
    if (!template && plans.length === 0) {
        return <PlanningStart formats={formats} pendingId={pendingId} onChoose={chooseFormat} createHref={`/w/${nanoId}/lab?crear=1`} />
    }

    // Una planeación nueva necesita un formato elegido, publicado y no archivado.
    const formatIssue = !template
        ? "Esta clase no tiene un formato elegido."
        : template.archivado
          ? "El formato de esta clase está archivado."
          : !template.tienePublicada
            ? "El formato de esta clase no tiene una versión publicada."
            : null
    const canCreate = formatIssue === null

    const handleCreate = async (input: { title: string; periodId: string | null }) => {
        if (!template) return
        try {
            const plan = await createPlan.mutateAsync({ templateId: template.id, ...input })
            setNewOpen(false)
            router.push(`${base}/${plan.id}`)
        } catch (err) {
            planningNotices.createFailed(err)
        }
    }

    const handleDelete = async () => {
        if (!toDelete) return
        try {
            await deletePlan.mutateAsync(toDelete.id)
            setToDelete(null)
            planningNotices.deleted()
        } catch (err) {
            planningNotices.deleteFailed(err)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-1">
                    <p className="text-sm text-muted-foreground">
                        Formato: <span className="font-medium text-foreground">{template ? template.nombre : "Sin elegir"}</span>
                        {formats.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setChooseOpen(true)}
                                className="ml-3 text-primary underline-offset-4 hover:underline"
                            >
                                {template ? "Cambiar" : "Elegir formato"}
                            </button>
                        )}
                    </p>
                    {formatIssue && <p className="text-xs text-muted-foreground">{formatIssue} Tus planeaciones siguen disponibles; para crear una nueva elige otro formato.</p>}
                </div>
                <Button className="h-10 gap-2 px-4 text-sm" disabled={!canCreate} onClick={() => setNewOpen(true)}>
                    <Plus className="size-4" />
                    Nueva planeación
                </Button>
            </div>

            {plans.length === 0 ? (
                <ListEmptyState
                    illustration={<PlanningIcon />}
                    title="Aún no hay planeaciones"
                    description="Crea la primera y diligénciala con el formato de la clase."
                    action={
                        <Button className="h-10 px-5 text-sm" disabled={!canCreate} onClick={() => setNewOpen(true)}>
                            Crear la primera planeación
                        </Button>
                    }
                />
            ) : (
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="pl-5">Planeación</TableHead>
                                <TableHead>Periodo</TableHead>
                                <TableHead>Estado</TableHead>
                                <TableHead>Actualizada</TableHead>
                                <TableHead className="w-12 pr-5" />
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {plans.map((plan) => (
                                <TableRow key={plan.id} onClick={() => router.push(`${base}/${plan.id}`)} className="cursor-pointer">
                                    <TableCell className="py-4 pl-5 font-medium text-foreground">{plan.title}</TableCell>
                                    <TableCell className="text-muted-foreground">{periods.find((p) => p.id === plan.periodId)?.name ?? "–"}</TableCell>
                                    <TableCell>
                                        <PlanStatusBadge status={plan.status} />
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">{formatDate(plan.updatedAt)}</TableCell>
                                    <TableCell className="pr-5" onClick={(e) => e.stopPropagation()}>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon-sm"
                                            aria-label={`Eliminar ${plan.title}`}
                                            title="Eliminar planeación"
                                            className="text-muted-foreground"
                                            onClick={() => setToDelete(plan)}
                                        >
                                            <Trash2 className="size-4" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            )}

            {chooseDialog}
            <NewPlanDialog
                open={newOpen}
                onOpenChange={setNewOpen}
                periods={periods}
                suggestedTitle={`Planeación ${plans.length + 1}`}
                isPending={createPlan.isPending}
                onCreate={handleCreate}
            />
            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
                title="¿Eliminar la planeación?"
                description={
                    <>
                        Vas a eliminar {toDelete?.title} con todo lo que escribiste. No se puede deshacer.
                    </>
                }
                tag="Planeación"
                confirmLabel="Eliminar"
                variant="destructive"
                isPending={deletePlan.isPending}
                onConfirm={handleDelete}
            />
        </div>
    )
}
