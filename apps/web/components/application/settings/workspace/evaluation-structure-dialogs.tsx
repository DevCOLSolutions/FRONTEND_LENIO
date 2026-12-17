"use client"

import { useState } from "react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Skeleton } from "@workspace/ui/components/skeleton"
import { Spinner } from "@workspace/ui/components/spinner"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { NAME_MAX, formatWeight, type EvaluationStructureTemplate, type TreeRow } from "@/lib/evaluation-structure"

function FieldError({ children }: { children: React.ReactNode }) {
    return (
        <p role="alert" className="text-xs text-destructive">
            {children}
        </p>
    )
}

/** Ver la estructura: el árbol de ejes, instrumentos y actividades con sus pesos, solo lectura. */
export function EvaluationStructureViewDialog({ open, onOpenChange, template, rows, isLoading, isError }: { open: boolean; onOpenChange: (open: boolean) => void; template: EvaluationStructureTemplate | null; rows: TreeRow[]; isLoading?: boolean; isError?: boolean }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex h-[32rem] max-h-[90vh] flex-col gap-0 p-0 sm:max-w-lg">
                <DialogHeader className="border-b border-border px-6 py-4">
                    <DialogTitle className="text-lg font-semibold">{template?.name}</DialogTitle>
                    <DialogDescription>El peso de cada nivel es relativo a su grupo. Para cambiar la estructura, hazlo desde la planilla de una clase y vuelve a guardarla.</DialogDescription>
                </DialogHeader>
                <div className="flex-1 overflow-y-auto px-6 py-4">
                    {isLoading ? (
                        <div className="space-y-2" aria-busy="true">
                            <Skeleton className="h-8 rounded-lg" />
                            <Skeleton className="h-8 rounded-lg" />
                            <Skeleton className="h-8 rounded-lg" />
                        </div>
                    ) : isError ? (
                        <p role="alert" className="text-sm text-destructive">
                            No pudimos cargar la estructura. Intenta de nuevo.
                        </p>
                    ) : rows.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">Esta estructura todavía no tiene ejes ni actividades.</p>
                    ) : (
                        <ul className="space-y-1">
                            {rows.map((row) => (
                                <li key={row.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/40" style={{ paddingLeft: `${0.5 + row.depth * 1.25}rem` }}>
                                    <span className={cn("min-w-0 truncate text-sm", row.isGroup ? "font-medium text-foreground" : "text-muted-foreground")}>{row.name}</span>
                                    <span className="shrink-0 text-xs text-muted-foreground">{formatWeight(row.weightPercentage)}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
                <DialogFooter className="border-t border-border px-6 py-4">
                    <Button variant="outline" onClick={() => onOpenChange(false)}>
                        Cerrar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

/** Editar el nombre y la descripción de una estructura guardada. */
export function EvaluationStructureEditDialog({ open, onOpenChange, template, pending, onSubmit }: { open: boolean; onOpenChange: (open: boolean) => void; template: EvaluationStructureTemplate | null; pending?: boolean; onSubmit: (values: { name: string; description: string | null }) => Promise<string | void> }) {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && template && <EditForm key={template.id} template={template} pending={pending} onSubmit={onSubmit} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function EditForm({ template, pending, onSubmit, onCancel }: { template: EvaluationStructureTemplate; pending?: boolean; onSubmit: (values: { name: string; description: string | null }) => Promise<string | void>; onCancel: () => void }) {
    const [name, setName] = useState(template.name)
    const [description, setDescription] = useState(template.description ?? "")
    const [serverError, setServerError] = useState<string | null>(null)
    const trimmed = name.trim()
    const localError = trimmed.length === 0 ? "Escribe un nombre." : trimmed.length > NAME_MAX ? `Máximo ${NAME_MAX} caracteres.` : null
    const [touched, setTouched] = useState(false)
    const error = serverError ?? (touched ? localError : null)

    async function save() {
        setTouched(true)
        if (localError) return
        const message = await onSubmit({ name: trimmed, description: description.trim() || null })
        if (message) setServerError(message)
    }

    return (
        <DialogContent className="gap-0 p-0 sm:max-w-md" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">Editar estructura</DialogTitle>
                <DialogDescription>Cambia el nombre y la descripción. Las clases que ya la usan no se modifican.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
                <div className="space-y-2">
                    <Label htmlFor="struct-name">Nombre</Label>
                    <Input id="struct-name" value={name} aria-invalid={Boolean(error)} onChange={(e) => { setServerError(null); setName(e.target.value) }} />
                    {error && <FieldError>{error}</FieldError>}
                </div>
                <div className="space-y-2">
                    <Label htmlFor="struct-desc">Descripción (opcional)</Label>
                    <Textarea id="struct-desc" rows={3} maxLength={1000} value={description} onChange={(e) => setDescription(e.target.value)} />
                </div>
            </div>
            <DialogFooter className="border-t border-border px-6 py-4">
                <Button variant="outline" disabled={pending} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button disabled={pending} onClick={save}>
                    {pending && <Spinner />}
                    Guardar cambios
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}

export interface FromClassDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    classes: { id: string; name: string }[]
    classesLoading?: boolean
    classId: string
    onClassChange: (classId: string) => void
    schemes: { id: string; name: string }[]
    schemesLoading?: boolean
    pending?: boolean
    onSubmit: (values: { schemeId: string; name: string }) => Promise<string | void>
}

/** Guardar como plantilla la estructura que ya armaste en una clase: se elige la clase, su estructura y el nombre. */
export function EvaluationStructureFromClassDialog(props: FromClassDialogProps) {
    return (
        <Dialog open={props.open} onOpenChange={props.onOpenChange}>
            {props.open && <FromClassForm {...props} onCancel={() => props.onOpenChange(false)} />}
        </Dialog>
    )
}

function FromClassForm({ classes, classesLoading, classId, onClassChange, schemes, schemesLoading, pending, onSubmit, onCancel }: FromClassDialogProps & { onCancel: () => void }) {
    const [schemeId, setSchemeId] = useState("")
    const [name, setName] = useState("")
    const [touched, setTouched] = useState(false)
    const [serverError, setServerError] = useState<string | null>(null)

    const trimmed = name.trim()
    const nameError = serverError ?? (touched ? (trimmed.length === 0 ? "Escribe un nombre." : trimmed.length > NAME_MAX ? `Máximo ${NAME_MAX} caracteres.` : null) : null)
    const schemeError = touched && !schemeId ? "Elige una estructura." : null

    function pickClass(id: string) {
        setSchemeId("")
        onClassChange(id)
    }

    function pickScheme(id: string) {
        setSchemeId(id)
        const scheme = schemes.find((s) => s.id === id)
        if (scheme && !name.trim()) setName(scheme.name)
    }

    async function save() {
        setTouched(true)
        if (!schemeId || trimmed.length === 0 || trimmed.length > NAME_MAX) return
        const message = await onSubmit({ schemeId, name: trimmed })
        if (message) setServerError(message)
    }

    return (
        <DialogContent className="gap-0 p-0 sm:max-w-md" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">Guardar la estructura de una clase</DialogTitle>
                <DialogDescription>Copiamos los ejes, instrumentos, actividades y pesos, sin calificaciones ni datos de estudiantes.</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 px-6 py-5">
                <div className="space-y-2">
                    <Label htmlFor="from-class">Clase</Label>
                    {classesLoading ? (
                        <Skeleton className="h-10 rounded-md" />
                    ) : classes.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">Todavía no tienes clases. Crea una y arma su planilla de calificaciones para poder guardarla.</p>
                    ) : (
                        <Select value={classId} onValueChange={pickClass}>
                            <SelectTrigger id="from-class" className="w-full">
                                <SelectValue placeholder="Elige una clase" />
                            </SelectTrigger>
                            <SelectContent>
                                {classes.map((c) => (
                                    <SelectItem key={c.id} value={c.id}>
                                        {c.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                </div>

                {classId && (
                    <div className="space-y-2">
                        <Label htmlFor="from-scheme">Estructura</Label>
                        {schemesLoading ? (
                            <Skeleton className="h-10 rounded-md" />
                        ) : schemes.length === 0 ? (
                            <p className="rounded-lg border border-dashed border-border px-4 py-3 text-sm text-muted-foreground">Esta clase aún no tiene una estructura de evaluación. Arma una en su planilla de calificaciones.</p>
                        ) : (
                            <Select value={schemeId} onValueChange={pickScheme}>
                                <SelectTrigger id="from-scheme" className="w-full" aria-invalid={Boolean(schemeError)}>
                                    <SelectValue placeholder="Elige una estructura" />
                                </SelectTrigger>
                                <SelectContent>
                                    {schemes.map((s) => (
                                        <SelectItem key={s.id} value={s.id}>
                                            {s.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        )}
                        {schemeError && <FieldError>{schemeError}</FieldError>}
                    </div>
                )}

                {schemeId && (
                    <div className="space-y-2">
                        <Label htmlFor="from-name">Nombre de la plantilla</Label>
                        <Input id="from-name" value={name} aria-invalid={Boolean(nameError)} onChange={(e) => { setServerError(null); setName(e.target.value) }} />
                        {nameError && <FieldError>{nameError}</FieldError>}
                    </div>
                )}
            </div>
            <DialogFooter className="border-t border-border px-6 py-4">
                <Button variant="outline" disabled={pending} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button disabled={pending || !schemeId} onClick={save}>
                    {pending && <Spinner />}
                    Guardar plantilla
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}
