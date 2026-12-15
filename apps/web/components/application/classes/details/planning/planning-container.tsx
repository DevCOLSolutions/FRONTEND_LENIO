"use client"

import { useState } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Plus, Trash2 } from "lucide-react"
import { PlanningIcon } from "@/components/application/icons/planning-icon"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { Skeleton } from "@workspace/ui/components/skeleton"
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
        return (
            <div className="space-y-4">
                <Skeleton className="h-12 w-full rounded-lg" />
                <Skeleton className="h-40 w-full rounded-lg" />
            </div>
        )
    }

    // Las planeaciones ya hechas se muestran siempre; los estados vacíos solo aplican si aún no hay ninguna.
    if (formats.length === 0 && plans.length === 0) {
        return (
            <ListEmptyState
                illustration={<PlanningIcon />}
                title="Primero, crea tu formato de planeación"
                description="Diséñalo una vez en Lenio Lab. Después lo eliges aquí y lo diligencias cuando quieras."
                action={
                    <Button asChild className="h-10 px-5 text-sm">
                        <Link href={`/w/${nanoId}/lab?crear=1`}>Crear formato</Link>
                    </Button>
                }
            />
        )
    }

    const chooseDialog = (
        <ChooseFormatDialog
            open={chooseOpen}
            onOpenChange={setChooseOpen}
            currentTemplateId={template?.id ?? null}
            isPending={setTemplate.isPending}
            onChoose={async (templateId) => {
                await setTemplate.mutateAsync(templateId)
                setChooseOpen(false)
            }}
        />
    )

    if (!template && plans.length === 0) {
        return (
            <>
                <ListEmptyState
                    illustration={<PlanningIcon />}
                    title="Elige el formato de planeación de esta clase"
                    description="Con él vas a crear todas las planeaciones de la clase. Puedes cambiarlo cuando quieras."
                    action={
                        <Button className="h-10 px-5 text-sm" onClick={() => setChooseOpen(true)}>
                            Elegir formato
                        </Button>
                    }
                />
                {chooseDialog}
            </>
        )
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
        } catch {
            sileo.error({ title: "No se pudo crear la planeación", description: "Intenta nuevamente." })
        }
    }

    const handleDelete = async () => {
        if (!toDelete) return
        await deletePlan.mutateAsync(toDelete.id)
        setToDelete(null)
        sileo.success({ title: "Planeación eliminada" })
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
                        Vas a eliminar <strong>{toDelete?.title}</strong> con todo lo que escribiste. No se puede deshacer.
                    </>
                }
                confirmLabel="Sí, eliminar"
                variant="destructive"
                isPending={deletePlan.isPending}
                onConfirm={handleDelete}
            />
        </div>
    )
}
