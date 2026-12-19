"use client"

import { useState, type ReactNode } from "react"
import { Check, CheckCircle2, Pencil, Plus, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { cn } from "@workspace/ui/lib/utils"
import { StepHeader } from "@/components/application/modals/new-class/step-header"
import { IconPicker } from "@/components/application/icons/icon-picker"
import { WorkspaceAvatar } from "@/components/application/workspace/workspace-avatar"
import { lenioPalette, resolveWorkspacePalette } from "@/lib/palette"
import { INSTITUTIONAL_TRIAL_DAYS, INSTITUTIONAL_TRIAL_SEATS } from "@/lib/workspace-creation"
import { COMMON_TIMEZONES, COUNTRIES, EDUCATIONAL_LEVELS, INSTITUTION_TYPES } from "@/lib/workspace-wizard-data"
import type { EducationalLevel } from "@/hooks/workspace/use-create-workspace"
import { addInvitee, type InviteRole, type WorkspaceWizardKind, type WorkspaceWizardState, type WorkspaceWizardStepId } from "@/lib/workspace-wizard"

export interface SpaceStepProps {
    state: WorkspaceWizardState
    errors: Record<string, string>
    onChange: (patch: Partial<WorkspaceWizardState>) => void
}

function Field({ id, label, required, error, children }: { id?: string; label: string; required?: boolean; error?: string; children: ReactNode }) {
    return (
        <div className="space-y-1.5">
            <Label htmlFor={id}>
                {label}
                {required && <span className="text-destructive"> *</span>}
            </Label>
            {children}
            {error && <p className="text-xs font-medium text-destructive">{error}</p>}
        </div>
    )
}

/** País y zona horaria: elegir un país propone su zona horaria típica. */
function CountryAndTimezone({ state, errors, onChange, onCountry }: SpaceStepProps & { onCountry: (code: string) => void }) {
    return (
        <div className="grid gap-4 sm:grid-cols-2">
            <Field label="País" required error={errors.country}>
                <Select value={state.country} onValueChange={onCountry}>
                    <SelectTrigger aria-invalid={Boolean(errors.country)}>
                        <SelectValue placeholder="Selecciona un país" />
                    </SelectTrigger>
                    <SelectContent>
                        {COUNTRIES.map((c) => (
                            <SelectItem key={c.code} value={c.code}>
                                <span className="mr-2">{c.flag}</span>
                                {c.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
            <Field label="Zona horaria" required error={errors.timezone}>
                <Select value={state.timezone} onValueChange={(timezone) => onChange({ timezone })}>
                    <SelectTrigger aria-invalid={Boolean(errors.timezone)}>
                        <SelectValue placeholder="Zona horaria" />
                    </SelectTrigger>
                    <SelectContent className="max-h-56">
                        {COMMON_TIMEZONES.map((tz) => (
                            <SelectItem key={tz} value={tz}>
                                {tz}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </Field>
        </div>
    )
}

export function StepPersonalData({ state, errors, onChange, onCountry }: SpaceStepProps & { onCountry: (code: string) => void }) {
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <StepHeader title="Tu espacio personal" description="Un lugar solo tuyo para tus clases, tus recursos y tus formatos." />
            <Field id="space-name" label="Nombre del espacio" required error={errors.name}>
                <Input
                    id="space-name"
                    value={state.name}
                    onChange={(e) => onChange({ name: e.target.value })}
                    placeholder="Ej: Mi espacio docente"
                    maxLength={100}
                    aria-invalid={Boolean(errors.name)}
                    autoFocus
                />
            </Field>
            <CountryAndTimezone state={state} errors={errors} onChange={onChange} onCountry={onCountry} />
        </div>
    )
}

export function StepInstitution({ state, errors, onChange }: SpaceStepProps) {
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <StepHeader
                title="Tu institución"
                description={`Tendrás ${INSTITUTIONAL_TRIAL_DAYS} días de prueba y hasta ${INSTITUTIONAL_TRIAL_SEATS} plazas, sin tarjeta de crédito.`}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <Field id="space-name" label="Nombre del espacio" required error={errors.name}>
                    <Input
                        id="space-name"
                        value={state.name}
                        onChange={(e) => onChange({ name: e.target.value })}
                        placeholder="Ej: Sede principal"
                        maxLength={100}
                        aria-invalid={Boolean(errors.name)}
                        autoFocus
                    />
                </Field>
                <Field id="institution-name" label="Nombre de la institución" required error={errors.institutionName}>
                    <Input
                        id="institution-name"
                        value={state.institutionName}
                        onChange={(e) => onChange({ institutionName: e.target.value })}
                        placeholder="Ej: Colegio Lenio"
                        maxLength={150}
                        aria-invalid={Boolean(errors.institutionName)}
                    />
                </Field>
                <Field label="Nivel educativo">
                    <Select value={state.educationalLevel} onValueChange={(educationalLevel: EducationalLevel) => onChange({ educationalLevel })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona el nivel" />
                        </SelectTrigger>
                        <SelectContent>
                            {EDUCATIONAL_LEVELS.map((level) => (
                                <SelectItem key={level.value} value={level.value}>
                                    {level.label}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
                <Field label="Tipo de institución">
                    <Select value={state.institutionType} onValueChange={(institutionType) => onChange({ institutionType })}>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecciona el tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            {INSTITUTION_TYPES.map((type) => (
                                <SelectItem key={type} value={type}>
                                    {type}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </Field>
            </div>
        </div>
    )
}

export function StepLocation({
    state,
    errors,
    onChange,
    onCountry,
    onSlug,
}: SpaceStepProps & {
    onCountry: (code: string) => void
    onSlug: (value: string) => void
}) {
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <StepHeader title="Ubicación y contacto" description="Dónde está la institución y cómo ubicarla. El contacto es opcional." />
            <CountryAndTimezone state={state} errors={errors} onChange={onChange} onCountry={onCountry} />
            <Field id="space-slug" label="Enlace del espacio" error={errors.slug}>
                <Input
                    id="space-slug"
                    value={state.slug}
                    onChange={(e) => onSlug(e.target.value)}
                    placeholder="mi-colegio"
                    aria-invalid={Boolean(errors.slug)}
                />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
                <Field id="contact-email" label="Correo de contacto" error={errors.contactEmail}>
                    <Input
                        id="contact-email"
                        type="email"
                        value={state.contactEmail}
                        onChange={(e) => onChange({ contactEmail: e.target.value })}
                        placeholder="contacto@colegio.edu"
                        aria-invalid={Boolean(errors.contactEmail)}
                    />
                </Field>
                <Field id="website" label="Sitio web">
                    <Input
                        id="website"
                        value={state.website}
                        onChange={(e) => onChange({ website: e.target.value })}
                        placeholder="https://colegio.edu"
                    />
                </Field>
            </div>
            <Field id="description" label="Descripción">
                <Textarea
                    id="description"
                    value={state.description}
                    onChange={(e) => onChange({ description: e.target.value })}
                    rows={3}
                    maxLength={500}
                />
            </Field>
        </div>
    )
}

export function StepIdentity({ state, onChange }: Pick<SpaceStepProps, "state" | "onChange">) {
    const palette = resolveWorkspacePalette(state.paletteId)
    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <StepHeader
                title="Color e ícono"
                description="Así reconocerás tu espacio en el selector y en la barra superior. Lo puedes cambiar después en Ajustes."
            />
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                <WorkspaceAvatar
                    workspace={{
                        name: state.name,
                        paletteId: state.paletteId,
                        iconId: state.iconId,
                    }}
                    size="md"
                />
                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{state.name.trim() || "Tu espacio"}</p>
                    <p className="text-xs text-muted-foreground">{palette.name}</p>
                </div>
            </div>
            <div className="space-y-2">
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2.5">
                    {lenioPalette.map((item) => {
                        const selected = palette.id === item.id
                        return (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => onChange({ paletteId: item.id })}
                                title={item.name}
                                aria-label={item.name}
                                aria-pressed={selected}
                                style={{ backgroundColor: item.hex }}
                                className={cn(
                                    "flex size-8 cursor-pointer items-center justify-center rounded-full border border-foreground/10 transition-transform",
                                    selected ? "scale-110 ring-2 ring-foreground ring-offset-2 ring-offset-background" : "hover:scale-105"
                                )}
                            >
                                {selected && <Check className="size-3.5" style={{ color: item.text }} />}
                            </button>
                        )
                    })}
                </div>
            </div>
            <div className="space-y-2">
                <Label>Ícono</Label>
                <IconPicker kind="workspace" value={state.iconId} onChange={(iconId) => onChange({ iconId })} />
            </div>
        </div>
    )
}

const ROLE_LABEL: Record<InviteRole, string> = {
    Member: "Miembro",
    Admin: "Administrador",
}

/** Personas a invitar al crear el espacio. Es opcional: las invitaciones salen cuando el espacio ya existe. */
export function StepMembers({ kind, state, onChange }: { kind: WorkspaceWizardKind } & Pick<SpaceStepProps, "state" | "onChange">) {
    const [email, setEmail] = useState("")
    const [role, setRole] = useState<InviteRole>("Member")
    const [error, setError] = useState<string | null>(null)

    const add = () => {
        const result = addInvitee(state.members, email, role)
        if (result.error) {
            setError(result.error)
            return
        }
        onChange({ members: result.list })
        setEmail("")
        setError(null)
    }

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <StepHeader
                title="Agrega a tu equipo"
                description={`Invita a quienes trabajarán contigo. ${kind === "Institutional" ? `Tu prueba incluye ${INSTITUTIONAL_TRIAL_SEATS} plazas. ` : ""}Es opcional: también puedes invitar después desde Equipos.`}
            />
            <div className="space-y-1.5">
                <Label htmlFor="member-email">Correo</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                    <Input
                        id="member-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                            setEmail(e.target.value)
                            setError(null)
                        }}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                e.preventDefault()
                                add()
                            }
                        }}
                        placeholder="nombre@correo.com"
                        autoComplete="off"
                        aria-invalid={Boolean(error)}
                        className="sm:flex-1"
                    />
                    <Select value={role} onValueChange={(v) => setRole(v as InviteRole)}>
                        <SelectTrigger className="sm:w-44" aria-label="Rol">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Member">Miembro</SelectItem>
                            <SelectItem value="Admin">Administrador</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button type="button" variant="outline" onClick={add}>
                        <Plus className="size-4" />
                        Agregar
                    </Button>
                </div>
                {error && <p className="text-xs font-medium text-destructive">{error}</p>}
            </div>
            {state.members.length > 0 && (
                <ul className="divide-y divide-border rounded-lg border border-border">
                    {state.members.map((member) => (
                        <li key={member.email} className="flex items-center justify-between gap-3 px-4 py-2.5">
                            <div className="min-w-0">
                                <p className="truncate text-sm font-medium text-foreground">{member.email}</p>
                                <p className="text-xs text-muted-foreground">{ROLE_LABEL[member.role]}</p>
                            </div>
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() =>
                                    onChange({
                                        members: state.members.filter((m) => m.email !== member.email),
                                    })
                                }
                                className="text-muted-foreground"
                            >
                                <X className="size-4" />
                                <span className="sr-only">Quitar a {member.email}</span>
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    )
}

export interface SpaceCreatedSummary {
    name: string
    invited: number
    failed: { email: string; message: string }[]
}

/** Pantalla final: el espacio ya existe y es la persona quien decide cuándo entrar. */
export function StepSuccess({ summary, onEnter, isEntering }: { summary: SpaceCreatedSummary; onEnter: () => void; isEntering: boolean }) {
    return (
        <div className="mx-auto flex h-full max-w-xl flex-col items-center justify-center gap-5 text-center">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary">
                <CheckCircle2 className="size-8" />
            </span>
            <div className="space-y-1">
                <h2 className="text-xl font-semibold text-foreground">¡Tu espacio está listo!</h2>
                <p className="text-sm text-muted-foreground">«{summary.name}» ya existe. Puedes entrar y empezar a trabajar.</p>
            </div>
            {summary.invited > 0 && (
                <p className="text-sm text-muted-foreground">
                    {summary.invited === 1 ? "Enviamos 1 invitación por correo." : `Enviamos ${summary.invited} invitaciones por correo.`}
                </p>
            )}
            {summary.failed.length > 0 && (
                <div role="status" className="w-full rounded-lg border border-border bg-muted/40 p-3 text-left">
                    <p className="text-sm font-medium text-foreground">No pudimos invitar a estas personas</p>
                    <ul className="mt-1 space-y-0.5">
                        {summary.failed.map((f) => (
                            <li key={f.email} className="text-xs text-muted-foreground">
                                {f.email}: {f.message}
                            </li>
                        ))}
                    </ul>
                    <p className="mt-2 text-xs text-muted-foreground">Puedes volver a invitarlas desde Equipos.</p>
                </div>
            )}
            <Button type="button" onClick={onEnter} disabled={isEntering}>
                Entrar a mi espacio de trabajo
            </Button>
        </div>
    )
}

function ReviewRow({
    label,
    value,
    step,
    onJump,
}: {
    label: string
    value: string
    step: WorkspaceWizardStepId
    onJump: (step: WorkspaceWizardStepId) => void
}) {
    return (
        <div className="flex items-start justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="truncate text-sm font-medium text-foreground">{value}</p>
            </div>
            <Button type="button" variant="ghost" size="icon-sm" onClick={() => onJump(step)} className="text-muted-foreground">
                <Pencil className="size-4" />
                <span className="sr-only">Editar {label}</span>
            </Button>
        </div>
    )
}

export function StepReview({
    kind,
    state,
    onJump,
}: {
    kind: WorkspaceWizardKind
    state: WorkspaceWizardState
    onJump: (step: WorkspaceWizardStepId) => void
}) {
    const country = COUNTRIES.find((c) => c.code === state.country)
    const place = `${country ? `${country.flag} ${country.name}` : state.country} · ${state.timezone}`
    const palette = resolveWorkspacePalette(state.paletteId)
    const rows: { label: string; value: string; step: WorkspaceWizardStepId }[] =
        kind === "Personal"
            ? [
                  {
                      label: "Nombre del espacio",
                      value: state.name.trim(),
                      step: "data",
                  },
                  { label: "País y zona horaria", value: place, step: "data" },
                  { label: "Color", value: palette.name, step: "identity" },
                  {
                      label: "Invitaciones",
                      value:
                          state.members.length === 0
                              ? "Ninguna por ahora"
                              : `${state.members.length} ${state.members.length === 1 ? "persona" : "personas"}`,
                      step: "members",
                  },
              ]
            : [
                  {
                      label: "Nombre del espacio",
                      value: state.name.trim(),
                      step: "institution",
                  },
                  {
                      label: "Institución",
                      value: `${state.institutionName.trim()} · ${state.institutionType}`,
                      step: "institution",
                  },
                  { label: "País y zona horaria", value: place, step: "location" },
                  ...(state.slug
                      ? [
                            {
                                label: "Enlace",
                                value: state.slug,
                                step: "location" as const,
                            },
                        ]
                      : []),
                  { label: "Color", value: palette.name, step: "identity" },
                  {
                      label: "Invitaciones",
                      value:
                          state.members.length === 0
                              ? "Ninguna por ahora"
                              : `${state.members.length} ${state.members.length === 1 ? "persona" : "personas"}`,
                      step: "members",
                  },
              ]

    return (
        <div className="mx-auto max-w-2xl space-y-6">
            <StepHeader title="Revisa y crea tu espacio" description="Si algo no te convence, edítalo antes de crearlo." />
            <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-3">
                <WorkspaceAvatar
                    workspace={{
                        name: state.name,
                        paletteId: state.paletteId,
                        iconId: state.iconId,
                    }}
                    size="md"
                />
                <p className="truncate text-sm font-medium text-foreground">{state.name.trim()}</p>
            </div>
            <div className="divide-y divide-border rounded-lg border border-border">
                {rows.map((row) => (
                    <ReviewRow key={row.label} {...row} onJump={onJump} />
                ))}
            </div>
        </div>
    )
}
