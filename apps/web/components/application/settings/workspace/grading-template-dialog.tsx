"use client"

import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Spinner } from "@workspace/ui/components/spinner"
import { Textarea } from "@workspace/ui/components/textarea"
import { Switch } from "@workspace/ui/components/switch"
import { cn } from "@workspace/ui/lib/utils"
import { lenioPalette } from "@/lib/palette"
import {
    DECIMAL_CHOICES,
    LEVEL_NAME_MAX,
    MAX_LEVELS,
    NAME_MAX,
    SCALE_KINDS,
    SHORT_CODE_MAX,
    emptyTemplateForm,
    fromTemplate,
    newLevel,
    toRequest,
    validateTemplateForm,
    type ScaleKind,
    type TemplateErrors,
    type TemplateForm,
} from "@/lib/grading-template"
import type { GradingTemplateDto } from "@/types/gradebook"

export interface GradingTemplateDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    /** Con plantilla, se edita; sin ella, se crea una nueva. */
    template?: GradingTemplateDto | null
    pending?: boolean
    /** Devuelve un texto si el servidor rechaza el nombre (por ejemplo, ya existe). */
    onSubmit: (body: ReturnType<typeof toRequest>) => Promise<string | void>
}

/** Crear o editar una escala de valoración. Alto fijo: el contenido se desplaza dentro. */
export function GradingTemplateDialog({ open, onOpenChange, template, pending, onSubmit }: GradingTemplateDialogProps) {
    // El formulario se reinicia al abrir porque el contenido solo existe mientras el diálogo está abierto.
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            {open && <TemplateForm key={template ? (template.publicId ?? template.id) : "new"} template={template} pending={pending} onSubmit={onSubmit} onCancel={() => onOpenChange(false)} />}
        </Dialog>
    )
}

function TemplateForm({ template, pending, onSubmit, onCancel }: { template?: GradingTemplateDto | null; pending?: boolean; onSubmit: GradingTemplateDialogProps["onSubmit"]; onCancel: () => void }) {
    const [form, setForm] = useState<TemplateForm>(() => (template ? fromTemplate(template) : emptyTemplateForm()))
    const [errors, setErrors] = useState<TemplateErrors>({ level: {} })
    const [submitted, setSubmitted] = useState(false)
    const [serverNameError, setServerNameError] = useState<string | null>(null)

    const editing = Boolean(template)
    const patch = (next: Partial<TemplateForm>) => {
        const merged = { ...form, ...next }
        setForm(merged)
        if (submitted) setErrors(validateTemplateForm(merged).errors)
    }
    const patchLevel = (key: string, next: Partial<TemplateForm["levels"][number]>) => patch({ levels: form.levels.map((l) => (l.key === key ? { ...l, ...next } : l)) })

    async function handleSave() {
        setSubmitted(true)
        const result = validateTemplateForm(form)
        setErrors(result.errors)
        if (!result.ok) return
        setServerNameError(null)
        const message = await onSubmit(toRequest(form))
        if (message) setServerNameError(message)
    }

    const nameError = serverNameError ?? errors.name

    return (
        <DialogContent className="flex h-[40rem] max-h-[90vh] flex-col gap-0 p-0 sm:max-w-2xl" showCloseButton={false}>
            <DialogHeader className="border-b border-border px-6 py-4">
                <DialogTitle className="text-lg font-semibold">{editing ? "Editar escala de valoración" : "Nueva escala de valoración"}</DialogTitle>
                <DialogDescription>Define la escala, desde dónde se aprueba y los niveles de desempeño. Las clases que ya lo usan no cambian.</DialogDescription>
            </DialogHeader>

            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                        <Label htmlFor="tpl-name">Nombre</Label>
                        <Input id="tpl-name" value={form.name} maxLength={NAME_MAX + 20} aria-invalid={Boolean(nameError)} onChange={(e) => { setServerNameError(null); patch({ name: e.target.value }) }} />
                        {nameError && <FieldError>{nameError}</FieldError>}
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tpl-kind">Tipo de escala</Label>
                        <Select value={form.scaleType} onValueChange={(v) => patch({ scaleType: v as ScaleKind })}>
                            <SelectTrigger id="tpl-kind" className="w-full">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                {SCALE_KINDS.map((k) => (
                                    <SelectItem key={k.value} value={k.value}>
                                        {k.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <p className="text-xs text-muted-foreground">{SCALE_KINDS.find((k) => k.value === form.scaleType)?.hint}</p>
                    </div>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="tpl-desc">Descripción (opcional)</Label>
                    <Textarea id="tpl-desc" value={form.description} rows={2} maxLength={1000} onChange={(e) => patch({ description: e.target.value })} />
                </div>

                <section className="space-y-3">
                    <div className="space-y-0.5">
                        <h5 className="text-sm font-medium text-foreground">Escala</h5>
                        <p className="text-xs text-muted-foreground">Déjala en blanco, con los niveles sin números, para guardar solo los niveles: cada clase elige su rango.</p>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-4">
                        <NumberField id="tpl-min" label="Mínimo" value={form.min} error={errors.min} onChange={(v) => patch({ min: v })} />
                        <NumberField id="tpl-max" label="Máximo" value={form.max} error={errors.max} onChange={(v) => patch({ max: v })} />
                        <NumberField id="tpl-passing" label="Aprueba con" value={form.passing} error={errors.passing} onChange={(v) => patch({ passing: v })} />
                        <div className="space-y-2">
                            <Label htmlFor="tpl-decimals">Decimales</Label>
                            <Select value={form.decimals} onValueChange={(v) => patch({ decimals: v })}>
                                <SelectTrigger id="tpl-decimals" className="w-full" aria-invalid={Boolean(errors.decimals)}>
                                    <SelectValue placeholder="Elegir" />
                                </SelectTrigger>
                                <SelectContent>
                                    {DECIMAL_CHOICES.map((d) => (
                                        <SelectItem key={d} value={String(d)}>
                                            {d === 0 ? "Sin decimales" : `${d} ${d === 1 ? "decimal" : "decimales"}`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                            {errors.decimals && <FieldError>{errors.decimals}</FieldError>}
                        </div>
                    </div>
                </section>

                <section className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                            <h5 className="text-sm font-medium text-foreground">Niveles de desempeño</h5>
                            <p className="text-xs text-muted-foreground">Opcional. Si los defines, deben cubrir toda la escala, sin cruces ni huecos.</p>
                        </div>
                        <Button type="button" variant="outline" size="sm" disabled={form.levels.length >= MAX_LEVELS} onClick={() => patch({ levels: [...form.levels, newLevel(form.levels.length)] })}>
                            <Plus /> Agregar nivel
                        </Button>
                    </div>

                    {form.levels.length === 0 ? (
                        <p className="rounded-lg border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">Sin niveles. Puedes agregarlos ahora o después.</p>
                    ) : (
                        <ul className="space-y-2">
                            {form.levels.map((level, i) => (
                                <li key={level.key} className="space-y-1">
                                    <div className="grid grid-cols-[auto_1fr_5rem_5rem_5rem_auto] items-center gap-2">
                                        <Select value={level.colorHex} onValueChange={(v) => patchLevel(level.key, { colorHex: v })}>
                                            <SelectTrigger aria-label={`Color del nivel ${i + 1}`} className="w-16 px-2">
                                                <span className="size-4 rounded-full border border-border" style={{ backgroundColor: level.colorHex }} />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {lenioPalette.map((c) => (
                                                    <SelectItem key={c.id} value={c.hex}>
                                                        <span className="inline-flex items-center gap-2">
                                                            <span className="size-3 rounded-full border border-border" style={{ backgroundColor: c.hex }} />
                                                            {c.name}
                                                        </span>
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <Input aria-label={`Nombre del nivel ${i + 1}`} placeholder="Nombre" value={level.name} maxLength={LEVEL_NAME_MAX + 10} aria-invalid={Boolean(errors.level[level.key])} onChange={(e) => patchLevel(level.key, { name: e.target.value })} />
                                        <Input aria-label={`Código del nivel ${i + 1}`} placeholder="Código" value={level.shortCode} maxLength={SHORT_CODE_MAX + 2} onChange={(e) => patchLevel(level.key, { shortCode: e.target.value })} />
                                        <Input aria-label={`Mínimo del nivel ${i + 1}`} inputMode="decimal" placeholder="Desde" value={level.min} onChange={(e) => patchLevel(level.key, { min: e.target.value })} />
                                        <Input aria-label={`Máximo del nivel ${i + 1}`} inputMode="decimal" placeholder="Hasta" value={level.max} onChange={(e) => patchLevel(level.key, { max: e.target.value })} />
                                        <Button type="button" variant="ghost" size="icon-sm" aria-label={`Quitar el nivel ${i + 1}`} onClick={() => patch({ levels: form.levels.filter((l) => l.key !== level.key) })}>
                                            <Trash2 />
                                        </Button>
                                    </div>
                                    {errors.level[level.key] && <FieldError>{errors.level[level.key]}</FieldError>}
                                </li>
                            ))}
                        </ul>
                    )}
                    {errors.levels && <FieldError>{errors.levels}</FieldError>}
                </section>

                <div className="flex items-center justify-between gap-4 rounded-lg border border-border px-4 py-3">
                    <div className="space-y-0.5">
                        <Label htmlFor="tpl-default">Predeterminada</Label>
                        <p className="text-xs text-muted-foreground">Se usa por defecto al crear una clase.</p>
                    </div>
                    <Switch id="tpl-default" checked={form.isDefault} onCheckedChange={(v) => patch({ isDefault: v })} />
                </div>
            </div>

            <DialogFooter className="border-t border-border px-6 py-4">
                <Button type="button" variant="outline" disabled={pending} onClick={onCancel}>
                    Cancelar
                </Button>
                <Button type="button" disabled={pending} onClick={handleSave}>
                    {pending && <Spinner />}
                    {editing ? "Guardar cambios" : "Crear escala de valoración"}
                </Button>
            </DialogFooter>
        </DialogContent>
    )
}

function NumberField({ id, label, value, error, onChange }: { id: string; label: string; value: string; error?: string; onChange: (value: string) => void }) {
    return (
        <div className="space-y-2">
            <Label htmlFor={id}>{label}</Label>
            <Input id={id} inputMode="decimal" value={value} aria-invalid={Boolean(error)} onChange={(e) => onChange(e.target.value)} />
            {error && <FieldError>{error}</FieldError>}
        </div>
    )
}

function FieldError({ children, className }: { children: React.ReactNode; className?: string }) {
    return (
        <p role="alert" className={cn("text-xs text-destructive", className)}>
            {children}
        </p>
    )
}
