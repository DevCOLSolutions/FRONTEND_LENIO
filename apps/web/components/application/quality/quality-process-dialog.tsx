"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { useSaveQualityProcess } from "@/hooks/quality/use-quality"
import { useQualityYearRule } from "@/hooks/quality/use-quality-year-rule"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PROCESS_KIND_LABEL, YEAR_GROUPING_LABEL, childKind } from "@/lib/quality"
import type { QualityProcess, QualityYearGrouping } from "@/types/quality"
import { QualityPersonSelect } from "./quality-person-select"

/** Con `process` se edita; con `parent` se crea dentro de él (o un macroproceso, si es null). */
export type ProcessDialogTarget = { process: QualityProcess } | { parent: QualityProcess | null }

export function QualityProcessDialog({ target, onClose }: { target: ProcessDialogTarget; onClose: () => void }) {
    const process = "process" in target ? target.process : undefined
    const parent = "parent" in target ? target.parent : undefined
    const kind = process?.kind ?? childKind(parent?.kind ?? null) ?? "Subprocess"
    const kindLabel = PROCESS_KIND_LABEL[kind].toLowerCase()

    const [name, setName] = useState(process?.name ?? "")
    const [code, setCode] = useState(process?.code ?? "")
    const [objective, setObjective] = useState(process?.objective ?? "")
    const [scope, setScope] = useState(process?.scope ?? "")
    const [responsible, setResponsible] = useState(process?.responsible?.userId ?? null)
    const [approver, setApprover] = useState(process?.approver?.userId ?? null)
    const [yearGrouping, setYearGrouping] = useState<QualityYearGrouping>(process?.yearGrouping ?? "CalendarYear")
    const yearRule = useQualityYearRule(kind === "Process")
    // Solo se pregunta si el colegio prefirió elegirlo en cada proceso
    const asksYear = kind === "Process" && yearRule.data?.yearGrouping === null
    const save = useSaveQualityProcess()

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            await save.mutateAsync({
                processId: process?.publicId,
                parentId: parent?.publicId,
                data: {
                    name: name.trim(),
                    code: code.trim() || null,
                    objective: objective.trim() || null,
                    scope: kind === "Group" ? null : scope.trim() || null,
                    responsibleUserId: responsible,
                    approverUserId: approver,
                    yearGrouping: asksYear ? yearGrouping : (process?.yearGrouping ?? null),
                },
            })
            sileo.success({ title: process ? "Guardamos los cambios" : `Creamos «${name.trim()}»` })
            onClose()
        } catch (err) {
            sileo.error({ title: "No pudimos guardar", description: getApiErrorMessage(err) })
        }
    }

    return (
        <Dialog open onOpenChange={(open) => !open && !save.isPending && onClose()}>
            <DialogContent className="sm:max-w-lg">
                <form onSubmit={handleSubmit} className="space-y-4">
                    <DialogHeader>
                        <DialogTitle>{process ? `Editar ${kindLabel}` : `Nuevo ${kindLabel}`}</DialogTitle>
                        <DialogDescription>
                            {parent ? `Dentro de «${parent.name}».` : "Guardamos cada cambio en el historial."}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
                        <Field>
                            <FieldLabel htmlFor="quality-name">Nombre</FieldLabel>
                            <Input id="quality-name" value={name} maxLength={150} required autoFocus onChange={(e) => setName(e.target.value)} />
                        </Field>
                        <Field>
                            <FieldLabel htmlFor="quality-code">Código</FieldLabel>
                            <Input id="quality-code" value={code} maxLength={20} onChange={(e) => setCode(e.target.value)} />
                        </Field>
                    </div>

                    <Field>
                        <FieldLabel htmlFor="quality-objective">Objetivo</FieldLabel>
                        <Textarea id="quality-objective" value={objective} maxLength={1000} onChange={(e) => setObjective(e.target.value)} />
                    </Field>

                    {kind !== "Group" && (
                        <Field>
                            <FieldLabel htmlFor="quality-scope">Alcance</FieldLabel>
                            <Textarea
                                id="quality-scope"
                                value={scope}
                                maxLength={1000}
                                placeholder="Desde la planeación hasta el informe final"
                                onChange={(e) => setScope(e.target.value)}
                            />
                        </Field>
                    )}

                    <div className="grid gap-4 sm:grid-cols-2">
                        <QualityPersonSelect
                            id="quality-responsible"
                            label="Responsable"
                            emptyLabel="Sin asignar"
                            description="Mantiene al día los documentos que no tengan uno propio."
                            value={responsible}
                            saved={process?.responsible}
                            onChange={setResponsible}
                        />
                        <QualityPersonSelect
                            id="quality-approver"
                            label="Quién aprueba"
                            emptyLabel={kind === "Group" ? "Quien administra la calidad" : "El del nivel de arriba"}
                            description={kind === "Group" ? "Vale para todos sus procesos." : "Si no eliges a nadie, vale el de arriba o quien administra la calidad."}
                            value={approver}
                            saved={process?.approver}
                            onChange={setApprover}
                        />
                    </div>

                    {asksYear && (
                        <Field>
                            <FieldLabel htmlFor="quality-year">Agrupar sus registros por</FieldLabel>
                            <Select value={yearGrouping} onValueChange={(v) => setYearGrouping(v as QualityYearGrouping)}>
                                <SelectTrigger id="quality-year">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    {Object.entries(YEAR_GROUPING_LABEL).map(([value, label]) => (
                                        <SelectItem key={value} value={value}>
                                            {label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            <FieldDescription className="text-xs">Sus subprocesos usan el mismo.</FieldDescription>
                        </Field>
                    )}

                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={save.isPending}>
                            Cancelar
                        </Button>
                        <Button type="submit" disabled={save.isPending || !name.trim()}>
                            {save.isPending && <Loader2 className="size-4 animate-spin" />}
                            Guardar
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
