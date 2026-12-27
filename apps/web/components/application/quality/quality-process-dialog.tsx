"use client"

import { useState } from "react"
import { Loader2 } from "lucide-react"
import { sileo } from "sileo"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Field, FieldDescription, FieldLabel } from "@workspace/ui/components/field"
import { Input } from "@workspace/ui/components/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { Textarea } from "@workspace/ui/components/textarea"
import { useSaveQualityProcess } from "@/hooks/quality/use-quality"
import { useWorkspaceMembers } from "@/hooks/teams/use-teams"
import { getApiErrorMessage } from "@/lib/api/translator"
import { PROCESS_KIND_LABEL, YEAR_GROUPING_LABEL, childKind } from "@/lib/quality"
import type { QualityProcess, QualityYearGrouping } from "@/types/quality"

/** Con `process` se edita; con `parent` se crea dentro de él (o un grupo, si es null). */
export type ProcessDialogTarget = { process: QualityProcess } | { parent: QualityProcess | null }

const NOBODY = "nobody"

export function QualityProcessDialog({ target, onClose }: { target: ProcessDialogTarget; onClose: () => void }) {
    const process = "process" in target ? target.process : undefined
    const parent = "parent" in target ? target.parent : undefined
    const kind = process?.kind ?? childKind(parent?.kind ?? null) ?? "Subprocess"
    const kindLabel = PROCESS_KIND_LABEL[kind].toLowerCase()

    const [name, setName] = useState(process?.name ?? "")
    const [code, setCode] = useState(process?.code ?? "")
    const [objective, setObjective] = useState(process?.objective ?? "")
    const [responsible, setResponsible] = useState(process?.responsible?.userId ?? NOBODY)
    const [yearGrouping, setYearGrouping] = useState<QualityYearGrouping>(process?.yearGrouping ?? "CalendarYear")
    const [visible, setVisible] = useState(process?.isVisibleToMembers ?? false)
    const { data: members = [] } = useWorkspaceMembers()
    const save = useSaveQualityProcess()

    // Quien ya no es miembro sigue apareciendo mientras sea el responsable guardado
    const people = members.map((m) => ({ userId: m.userId, name: m.fullName || m.email }))
    const current = process?.responsible
    if (current && !people.some((p) => p.userId === current.userId)) people.push({ userId: current.userId, name: current.name })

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
                    responsibleUserId: responsible === NOBODY ? null : responsible,
                    yearGrouping: kind === "Process" ? yearGrouping : null,
                    visibleToMembers: kind === "Process" ? visible : null,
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

                    <Field>
                        <FieldLabel htmlFor="quality-responsible">Responsable</FieldLabel>
                        <Select value={responsible} onValueChange={setResponsible}>
                            <SelectTrigger id="quality-responsible">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value={NOBODY}>Sin asignar</SelectItem>
                                {people.map((p) => (
                                    <SelectItem key={p.userId} value={p.userId}>
                                        {p.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Field>

                    {kind === "Process" && (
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

                    {kind === "Process" && (
                        <Field orientation="horizontal">
                            <FieldLabel htmlFor="quality-visible">Lo ven todos los miembros</FieldLabel>
                            <Switch id="quality-visible" checked={visible} onCheckedChange={setVisible} />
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
