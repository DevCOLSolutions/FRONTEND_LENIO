"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import { useGradingTemplates } from "@/hooks/evaluations/use-grading-templates"
import { useGradingTemplateMutations } from "@/hooks/evaluations/use-grading-template-mutations"
import { ApiError, getApiErrorMessage } from "@/lib/api"
import type { GradingTemplateDto } from "@/types/gradebook"
import { GradingSystemsList, templateKey } from "./grading-systems-list"
import { GradingTemplateDialog } from "./grading-template-dialog"
import { PreferenceCard } from "./preference-card"

/** Preferencias académicas del espacio. Cada preferencia es su propia tarjeta; hoy: sistemas de valoración. */
export function AcademicBlock() {
    return (
        <div className="space-y-4">
            <GradingSystemsPreference />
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
            sileo.success({ title: editing ? "Guardamos los cambios" : "Creamos tu sistema de valoración" })
        } catch (err) {
            if (err instanceof ApiError && err.code === "GradingTemplate.DuplicateName") return getApiErrorMessage(err)
            sileo.error({ title: editing ? "No pudimos guardar los cambios" : "No pudimos crear el sistema de valoración", description: getApiErrorMessage(err, "Intenta de nuevo.") })
        }
    }

    async function handleDelete() {
        if (!toDelete) return
        const target = toDelete
        await run(target, () => remove.mutateAsync(target), "Eliminamos el sistema de valoración", "No pudimos eliminarlo")
        setToDelete(null)
    }

    const isLast = templates.length === 1

    return (
        <PreferenceCard
            title="Sistemas de valoración"
            description="Cómo evalúas: la escala, desde dónde se aprueba y los niveles de desempeño. Cada clase parte de uno."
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
                onDuplicate={(template) => void run(template, () => duplicate.mutateAsync(template), "Creamos una copia", "No pudimos duplicarlo")}
                onSetDefault={(template) => void run(template, () => setDefault.mutateAsync(template), "Lo marcamos como predeterminado", "No pudimos marcarlo como predeterminado")}
                onDelete={setToDelete}
                busyId={busyId}
            />

            <GradingTemplateDialog open={dialog.open} onOpenChange={(open) => setDialog((d) => ({ ...d, open }))} template={dialog.template} pending={create.isPending || update.isPending} onSubmit={handleSubmit} />

            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(open) => !open && setToDelete(null)}
                title="¿Eliminar este sistema de valoración?"
                description={
                    <span className="space-y-2">
                        <span className="block">Las clases que ya lo usan no cambian.</span>
                        {toDelete?.isDefault && <span className="block">Es el predeterminado: después tendrás que elegir otro.</span>}
                        {isLast && <span className="block">Es el único. Sin un sistema de valoración no podrás crear clases hasta definir uno.</span>}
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
