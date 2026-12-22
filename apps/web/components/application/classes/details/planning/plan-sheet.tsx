"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Check, Eraser, Loader2, MoreHorizontal, Printer, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { FillContext, type FillContextValue } from "@/components/application/builderTemplates/renderer/fill-context"
import TemplatePaper from "@/components/application/builderTemplates/renderer/template-paper"
import { LenioLoader } from "@/components/application/icons/lenio-loader"
import { useTemplateVersions } from "@/hooks/builderTemplate/use-template-versions"
import { usePlan } from "@/hooks/planning/use-class-planning"
import { useToday } from "@/hooks/use-today"
import { planApi } from "@/lib/builderTemplate/document-api"
import { formatDate, formatSavedAt } from "@/lib/dateFormat"
import { planningNotices } from "@/lib/planning-notices"
import { hasPlanContent } from "@/lib/plan-content"
import { useAuthStore } from "@/store/auth-store"
import { useClaseStore } from "@/store/class-store"
import { useWorkspaceStore } from "@/store/workspace-store"
import type { TemplateFieldValueData } from "@/types/builderTemplate/template-instance"
import type { TemplateVariable } from "@/types/builderTemplate/template-variable"
import type { ClassPlan } from "@/types/planning"

const AUTOSAVE_MS = 600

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

interface PlanSheetProps {
    classId: string
    /** Formato elegido para la clase: con él nace la planeación de un periodo que aún no la tiene. */
    templateId: string | null
    period: { id: string; name: string; isClosed?: boolean }
    plan: ClassPlan | null
    /** Lugar de la fila de arriba donde van el estado de guardado e Imprimir. */
    actionsSlot: HTMLElement | null
    /** Para volver a montar la hoja en blanco. */
    onDeleted: () => void
}

/**
 * La hoja de la planeación de un periodo, lista para llenar. No se crea nada hasta que se escribe.
 * Se monta una vez por periodo (key), así que lo que había al entrar no cambia mientras se escribe.
 */
export function PlanSheet({ classId, templateId, period, plan, actionsSlot, onDeleted }: PlanSheetProps) {
    const [initial] = useState(plan)
    const { data: saved, isLoading } = usePlan(classId, initial?.id ?? "")
    const formatId = initial?.templateId ?? templateId ?? ""
    const { data: versions, isLoading: loadingVersions } = useTemplateVersions(formatId)

    if (isLoading || loadingVersions) return <LenioLoader area="planning" />

    const version = versions?.items.find((v) => (initial ? v.id === initial.versionId : v.status === "published"))

    if (!version) {
        return <Message text="No encontramos el formato de esta planeación. Elige otro con «Cambiar»." />
    }

    return (
        <Sheet
            classId={classId}
            templateId={formatId}
            period={period}
            planId={initial?.id ?? null}
            lastSavedAt={saved?.updatedAt ?? initial?.updatedAt ?? null}
            initialValues={saved?.values ?? initial?.values ?? {}}
            version={version}
            actionsSlot={actionsSlot}
            onDeleted={onDeleted}
        />
    )
}

function Message({ text }: { text: string }) {
    return <p className="rounded-lg border border-dashed border-border px-6 py-16 text-center text-sm text-muted-foreground">{text}</p>
}

interface SheetProps {
    classId: string
    templateId: string
    period: PlanSheetProps["period"]
    planId: string | null
    lastSavedAt: string | null
    initialValues: Record<string, TemplateFieldValueData>
    version: NonNullable<ReturnType<typeof useTemplateVersions>["data"]>["items"][number]
    actionsSlot: HTMLElement | null
    onDeleted: () => void
}

function Sheet({ classId, templateId, period, planId, lastSavedAt, initialValues, version, actionsSlot, onDeleted }: SheetProps) {
    const queryClient = useQueryClient()
    const clase = useClaseStore((s) => s.active)
    const user = useAuthStore((s) => s.user)
    const workspace = useWorkspaceStore((s) => s.active)
    const today = useToday()
    const [values, setValues] = useState(initialValues)
    const [dirty, setDirty] = useState(false)
    const readOnly = Boolean(period.isClosed)

    const id = useRef(planId)
    const creating = useRef<Promise<string> | null>(null)
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const pending = useRef<Record<string, TemplateFieldValueData> | null>(null)

    const save = useMutation({
        mutationFn: async (next: Record<string, TemplateFieldValueData>) => {
            if (!id.current) {
                creating.current ??= planApi
                    .create(classId, { templateId, title: period.name, periodId: period.id })
                    .then((created) => created.id)
                    .catch((err) => {
                        creating.current = null
                        throw err
                    })
                id.current = await creating.current
            }
            return planApi.update(classId, id.current, { values: next, status: "en_progreso" })
        },
        onSuccess: (updated) => {
            queryClient.setQueryData(["planning", "plan", updated.id], updated)
            // Al momento, para que al volver a esta pestaña no se cree otra
            queryClient.setQueryData<ClassPlan[]>(["planning", "plans", classId], (plans = []) => [
                updated,
                ...plans.filter((p) => p.id !== updated.id),
            ])
        },
        onError: (err) => planningNotices.saveFailed(err),
    })
    const { mutate } = save

    const flush = useCallback(() => {
        if (timer.current) clearTimeout(timer.current)
        timer.current = null
        if (!pending.current) return
        const next = pending.current
        pending.current = null
        setDirty(false)
        mutate(next)
    }, [mutate])

    // Si se cambia de periodo o de pantalla con algo sin guardar, se guarda al salir.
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
            setDirty(true)
            if (timer.current) clearTimeout(timer.current)
            timer.current = setTimeout(flush, AUTOSAVE_MS)
        },
        [flush]
    )

    const fill: FillContextValue = useMemo(
        () => ({
            values,
            setValue,
            readOnly,
            variables: resolvePlanVariables(version.variables ?? [], {
                teacher: user?.name ?? "",
                className: clase?.nombre ?? "",
                institution: workspace?.name ?? "",
                period: period.name,
                today: formatDate(today),
            }),
        }),
        [values, setValue, readOnly, version, user, clase, workspace, period.name, today]
    )

    const [confirm, setConfirm] = useState<"clear" | "delete" | null>(null)
    const written = hasPlanContent(values)

    /** Lo que estaba por guardarse ya no interesa. */
    const discardPending = () => {
        if (timer.current) clearTimeout(timer.current)
        timer.current = null
        pending.current = null
        setDirty(false)
    }

    const clear = () => {
        discardPending()
        // El servidor combina los valores: para borrar hay que mandar cada campo vacío
        const empty = Object.fromEntries(Object.keys(values).map((key) => [key, null])) as unknown as Record<string, TemplateFieldValueData>
        setValues({})
        mutate(empty, { onSuccess: () => planningNotices.cleared(period.name) })
        setConfirm(null)
    }

    const remove = useMutation({
        mutationFn: () => planApi.remove(classId, id.current!),
        onSuccess: () => {
            queryClient.setQueryData<ClassPlan[]>(["planning", "plans", classId], (plans = []) => plans.filter((p) => p.id !== id.current))
            setConfirm(null)
            planningNotices.deleted(period.name)
            onDeleted()
        },
        onError: (err) => planningNotices.deleteFailed(err),
    })

    const saving = dirty || save.isPending
    const savedAt = save.data?.updatedAt ?? lastSavedAt
    const status = readOnly
        ? "Periodo cerrado · solo lectura"
        : saving
          ? "Guardando…"
          : save.isError
            ? "No se guardó"
            : savedAt
              ? formatSavedAt(savedAt)
              : null

    return (
        <>
            {actionsSlot &&
                createPortal(
                    <>
                        <span className="flex items-center gap-1.5 text-xs text-muted-foreground" aria-live="polite">
                            {saving ? <Loader2 className="size-3.5 animate-spin" /> : status?.startsWith("Guardado") ? <Check className="size-3.5" /> : null}
                            {status}
                        </span>
                        <Button type="button" variant="ghost" size="sm" className="gap-1.5 text-xs text-muted-foreground" onClick={() => window.print()}>
                            <Printer className="size-3.5" />
                            Imprimir
                        </Button>
                        {!readOnly && savedAt && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button type="button" variant="ghost" size="icon-sm" className="cursor-pointer text-muted-foreground" aria-label="Más opciones">
                                        <MoreHorizontal className="size-4" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem disabled={!written} onSelect={() => setConfirm("clear")}>
                                        <Eraser className="size-4" />
                                        Vaciar hoja
                                    </DropdownMenuItem>
                                    <DropdownMenuItem variant="destructive" onSelect={() => setConfirm("delete")}>
                                        <Trash2 className="size-4" />
                                        Eliminar planeación
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </>,
                    actionsSlot
                )}
            <ConfirmDialog
                open={confirm !== null}
                onOpenChange={(open) => !open && setConfirm(null)}
                variant="destructive"
                tag="Planeación"
                title={confirm === "clear" ? `¿Vaciar la hoja de ${period.name}?` : `¿Eliminar la planeación de ${period.name}?`}
                description={
                    confirm === "clear"
                        ? "Se borra todo lo que escribiste y la hoja queda en blanco. No se puede deshacer."
                        : written
                          ? "Se va con todo lo que escribiste. No se puede deshacer."
                          : "Aún no has escrito nada en ella."
                }
                confirmText={written ? period.name : undefined}
                confirmLabel={confirm === "clear" ? "Vaciar" : "Eliminar"}
                isPending={remove.isPending}
                onConfirm={() => {
                    if (confirm === "clear") return clear()
                    discardPending()
                    remove.mutate()
                }}
            />
            <div data-print-area className="overflow-x-auto rounded-lg bg-muted/40 p-4 sm:p-8 print:overflow-visible print:bg-white print:p-0">
                <FillContext.Provider value={fill}>
                    {/* w-max + mx-auto: se centra cuando cabe y, si no, se puede desplazar sin recortar el borde izquierdo. */}
                    <div className="mx-auto flex w-max flex-col gap-8 print:gap-0">
                        <TemplatePaper root={version.root} canvas={version.canvas} />
                    </div>
                </FillContext.Provider>
            </div>
        </>
    )
}
