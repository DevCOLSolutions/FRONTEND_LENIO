"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useGradingTemplates } from "@/hooks/evaluations/use-grading-templates"
import { useGradingTemplateMutations } from "@/hooks/evaluations/use-grading-template-mutations"
import { useEvaluationTemplateMutations, useEvaluationTemplates } from "@/hooks/evaluations/use-evaluation-templates"
import { useClassEvaluationSchemes, useEvaluationScheme } from "@/hooks/evaluations/use-evaluation-schemes"
import { useClases } from "@/hooks/classes/use-clases"
import { copyName, flattenStructure, structureDeleteMessage, structureId, type EvaluationStructureTemplate } from "@/lib/evaluation-structure"
import { ApiError, getApiErrorMessage } from "@/lib/api"
import { deleteUsageMessage } from "@/lib/grading-template"
import type { GradingTemplateDto } from "@/types/gradebook"
import { EvaluationStructureEditDialog, EvaluationStructureFromClassDialog, EvaluationStructureViewDialog } from "./evaluation-structure-dialogs"
import { EvaluationStructuresList } from "./evaluation-structures-list"
import { GradingSystemsList, templateKey } from "./grading-systems-list"
import { GradingTemplateDialog } from "./grading-template-dialog"
import { PreferenceCard } from "./preference-card"

/** Preferencias académicas del espacio. Cada preferencia es su propia tarjeta: escalas de valoración y estructuras de evaluación. */
export function AcademicBlock() {
    return (
        <div className="space-y-4">
            <GradingSystemsPreference />
            <EvaluationStructuresPreference />
        </div>
    )
}

function GradingSystemsPreference() {
    const { data: templates = [], isLoading, isError, refetch } = useGradingTemplates()
    const { create, update, duplicate, setDefault, remove } = useGradingTemplateMutations()

    const [dialog, setDialog] = useState<{ open: boolean; template: GradingTemplateDto | null }>({ open: false, template: null })
    const [toDelete, setToDelete] = useState<GradingTemplateDto | null>(null)
    const [busyId, setBusyId] = useState<string | null>(null)

    const run = async (template: GradingTemplateDto, action: () => Promise<unknown>, success: string, failure: string) => {
        setBusyId(templateKey(template))
        try {
            await action()
            sileo.success({ title: success })
        } catch (err) {
            sileo.error({ title: failure, description: getApiErrorMessage(err, "Intenta de nuevo.") })
        } finally {
            setBusyId(null)
        }
    }

    async function handleSubmit(body: Parameters<React.ComponentProps<typeof GradingTemplateDialog>["onSubmit"]>[0]) {
        const editing = dialog.template
        try {
            if (editing) await update.mutateAsync({ template: editing, body })
            else await create.mutateAsync(body)
            setDialog({ open: false, template: null })
            sileo.success({ title: editing ? "Guardamos los cambios" : "Creamos tu escala de valoración" })
        } catch (err) {
            if (err instanceof ApiError && err.code === "GradingTemplate.DuplicateName") return getApiErrorMessage(err)
            sileo.error({ title: editing ? "No pudimos guardar los cambios" : "No pudimos crear la escala de valoración", description: getApiErrorMessage(err, "Intenta de nuevo.") })
        }
    }

    async function handleDelete() {
        if (!toDelete) return
        const target = toDelete
        await run(target, () => remove.mutateAsync(target), "Eliminamos la escala de valoración", "No pudimos eliminarla")
        setToDelete(null)
    }

    const isLast = templates.length === 1

    return (
        <PreferenceCard
            title="Escalas de valoración"
            description="Cómo calificas: la escala, desde dónde se aprueba y los niveles de desempeño. Cada clase parte de una."
            action={
                templates.length > 0 && !isLoading && !isError ? (
                    <Button size="sm" onClick={() => setDialog({ open: true, template: null })}>
                        <Plus /> Agregar
                    </Button>
                ) : undefined
            }
        >
            <GradingSystemsList
                templates={templates}
                isLoading={isLoading}
                isError={isError}
                onRetry={() => void refetch()}
                onAdd={() => setDialog({ open: true, template: null })}
                onEdit={(template) => setDialog({ open: true, template })}
                onDuplicate={(template) => void run(template, () => duplicate.mutateAsync(template), "Creamos una copia", "No pudimos duplicarla")}
                onSetDefault={(template) => void run(template, () => setDefault.mutateAsync(template), "La marcamos como predeterminada", "No pudimos marcarla como predeterminada")}
                onDelete={setToDelete}
                busyId={busyId}
            />

            <GradingTemplateDialog open={dialog.open} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} template={dialog.template} pending={create.isPending || update.isPending} onSubmit={handleSubmit} />

            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
                title="¿Eliminar esta escala de valoración?"
                description={
                    <span className="space-y-2">
                        <span className="block">{deleteUsageMessage(toDelete?.usedByClassesCount)}</span>
                        {toDelete?.isDefault && <span className="block">Es la predeterminada: después tendrás que elegir otra.</span>}
                        {isLast && <span className="block">Es la única. Sin una escala de valoración no podrás crear clases hasta definir una.</span>}
                    </span>
                }
                confirmLabel="Eliminar"
                variant="destructive"
                isPending={remove.isPending}
                onConfirm={handleDelete}
            />
        </PreferenceCard>
    )
}

function EvaluationStructuresPreference() {
    const { data: templates = [], isLoading, isError, refetch } = useEvaluationTemplates()
    const { update, remove, saveAsTemplate } = useEvaluationTemplateMutations()

    const [viewing, setViewing] = useState<EvaluationStructureTemplate | null>(null)
    const [editing, setEditing] = useState<EvaluationStructureTemplate | null>(null)
    const [toDelete, setToDelete] = useState<EvaluationStructureTemplate | null>(null)
    const [fromClassOpen, setFromClassOpen] = useState(false)
    const [classId, setClassId] = useState("")
    const [busyId, setBusyId] = useState<string | null>(null)

    const tree = useEvaluationScheme(viewing ? structureId(viewing) : undefined)
    const classes = useClases({ enabled: fromClassOpen })
    const classSchemes = useClassEvaluationSchemes(classId || undefined)

    const run = async (template: EvaluationStructureTemplate, action: () => Promise<unknown>, success: string, failure: string) => {
        setBusyId(structureId(template))
        try {
            await action()
            sileo.success({ title: success })
        } catch (err) {
            sileo.error({ title: failure, description: getApiErrorMessage(err, "Intenta de nuevo.") })
        } finally {
            setBusyId(null)
        }
    }

    async function handleEdit(values: { name: string; description: string | null }) {
        if (!editing) return
        try {
            await update.mutateAsync({ id: structureId(editing), ...values })
            setEditing(null)
            sileo.success({ title: "Guardamos los cambios" })
        } catch (err) {
            if (err instanceof ApiError && err.code === "EvaluationScheme.DuplicateName") return getApiErrorMessage(err)
            sileo.error({ title: "No pudimos guardar los cambios", description: getApiErrorMessage(err, "Intenta de nuevo.") })
        }
    }

    async function handleFromClass(values: { schemeId: string; name: string }) {
        try {
            await saveAsTemplate.mutateAsync({ schemeId: values.schemeId, newName: values.name })
            setFromClassOpen(false)
            setClassId("")
            sileo.success({ title: "Guardamos la estructura como plantilla" })
        } catch (err) {
            if (err instanceof ApiError && err.code === "EvaluationScheme.DuplicateName") return getApiErrorMessage(err)
            sileo.error({ title: "No pudimos guardar la estructura", description: getApiErrorMessage(err, "Intenta de nuevo.") })
        }
    }

    async function handleDelete() {
        if (!toDelete) return
        const target = toDelete
        await run(target, () => remove.mutateAsync(structureId(target)), "Eliminamos la estructura", "No pudimos eliminarla")
        setToDelete(null)
    }

    return (
        <PreferenceCard
            title="Estructuras de evaluación"
            description="Cómo organizas las notas: ejes, instrumentos, actividades y sus pesos. Guárdalas para no armarlas otra vez en cada clase."
            action={
                templates.length > 0 && !isLoading && !isError ? (
                    <Button size="sm" onClick={() => setFromClassOpen(true)}>
                        <Plus /> Guardar desde una clase
                    </Button>
                ) : undefined
            }
        >
            <EvaluationStructuresList
                templates={templates}
                isLoading={isLoading}
                isError={isError}
                onRetry={() => void refetch()}
                onAdd={() => setFromClassOpen(true)}
                onView={setViewing}
                onEdit={setEditing}
                onDuplicate={(template) =>
                    void run(
                        template,
                        () => saveAsTemplate.mutateAsync({ schemeId: structureId(template), newName: copyName(template.name, templates.map((t) => t.name)) }),
                        "Creamos una copia",
                        "No pudimos duplicarla"
                    )
                }
                onDelete={setToDelete}
                busyId={busyId}
            />

            <EvaluationStructureViewDialog open={viewing !== null} onOpenChange={(open) => !open && setViewing(null)} template={viewing} rows={flattenStructure(tree.data?.rootNodes)} isLoading={tree.isLoading} isError={tree.isError} />

            <EvaluationStructureEditDialog open={editing !== null} onOpenChange={(open) => !open && setEditing(null)} template={editing} pending={update.isPending} onSubmit={handleEdit} />

            <EvaluationStructureFromClassDialog
                open={fromClassOpen}
                onOpenChange={(open) => {
                    setFromClassOpen(open)
                    if (!open) setClassId("")
                }}
                classes={(classes.data?.items ?? []).map((c) => ({ id: c.id, name: c.nombre }))}
                classesLoading={classes.isLoading}
                classId={classId}
                onClassChange={setClassId}
                schemes={(classSchemes.data ?? []).filter((s) => !s.isTemplate).map((s) => ({ id: s.id, name: s.name }))}
                schemesLoading={Boolean(classId) && classSchemes.isLoading}
                pending={saveAsTemplate.isPending}
                onSubmit={handleFromClass}
            />

            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
                title="¿Eliminar esta estructura?"
                description={`${structureDeleteMessage(toDelete?.usedByCount)} Esta acción no se puede deshacer.`}
                confirmLabel="Eliminar"
                variant="destructive"
                isPending={remove.isPending}
                onConfirm={handleDelete}
            />
        </PreferenceCard>
    )
}
