"use client"

import { useEffect, useRef, useState } from "react"
import { Building2, Camera, Check, User, X } from "lucide-react"
import { Badge } from "@workspace/ui/components/badge"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { useWorkspaceStore } from "@/store/workspace-store"
import { useUpdateWorkspace, type UpdateWorkspacePayload } from "@/hooks/workspace/use-update-workspace"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { lenioPalette, resolveWorkspacePalette } from "@/lib/palette"
import { resolveWorkspaceIconId } from "@/lib/icon-catalog/workspace-icon-catalog"
import { IconPicker } from "../../icons/icon-picker"
import { WorkspaceIcon } from "../../workspace/workspace-icons"
import { SettingsCard } from "./settings-block"
import { SaveStatus, savedNow, type SaveState } from "./save-status"

/** Espera tras dejar de escribir antes de guardar el texto. */
const TEXT_DELAY_MS = 900
/** Espera corta para agrupar en una sola petición varios cambios seguidos (color, ícono, foto). */
const PICK_DELAY_MS = 350

type CardId = "info" | "look"

const parseEducationalLevel = (level?: string | number | null): number | null => {
    if (!level) return 1
    if (typeof level === "number") return level
    const l = level.toLowerCase()
    if (l === "k12" || l === "k-12") return 1
    if (l.includes("higher") || l.includes("universit")) return 2
    if (l.includes("bootcamp") || l.includes("technic")) return 3
    const parsed = parseInt(level, 10)
    return Number.isNaN(parsed) ? 1 : parsed
}

/** Identidad y apariencia del espacio. Todo se guarda solo: el texto al dejar de escribir y el resto al elegirlo. */
export function IdentityBlock() {
    const workspace = useWorkspaceStore((s) => s.active)
    const isInstitutional = useIsInstitutionalWorkspace()
    const update = useUpdateWorkspace()
    const fileRef = useRef<HTMLInputElement>(null)

    const [name, setName] = useState(workspace?.name ?? "")
    const [description, setDescription] = useState(workspace?.description ?? "")
    const [paletteId, setPaletteId] = useState(resolveWorkspacePalette(workspace?.paletteId).id)
    const [iconId, setIconId] = useState(resolveWorkspaceIconId(workspace?.iconId))
    const [logoUrl, setLogoUrl] = useState<string | null>(workspace?.logoUrl ?? null)
    const [status, setStatus] = useState<Record<CardId, SaveState>>({ info: { state: "idle" }, look: { state: "idle" } })
    const [nameError, setNameError] = useState(false)

    // Se cargan los datos una sola vez por espacio, cuando llegan del servidor
    const loadedFor = useRef<string | null>(null)
    useEffect(() => {
        if (!workspace || loadedFor.current === workspace.publicId) return
        loadedFor.current = workspace.publicId ?? workspace.nanoId
        setName(workspace.name ?? "")
        setDescription(workspace.description ?? "")
        setPaletteId(resolveWorkspacePalette(workspace.paletteId).id)
        setIconId(resolveWorkspaceIconId(workspace.iconId))
        setLogoUrl(workspace.logoUrl ?? null)
    }, [workspace])

    // Lo último que escribió o eligió la persona, para guardar siempre lo más reciente
    const latest = useRef({ name, description, paletteId, iconId, logoUrl, workspace })
    useEffect(() => {
        latest.current = { name, description, paletteId, iconId, logoUrl, workspace }
    })

    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
    const pending = useRef<Set<CardId>>(new Set())
    useEffect(() => () => clearTimeout(timer.current), [])

    const flush = () => {
        const { name: n, description: d, paletteId: p, iconId: i, logoUrl: l, workspace: ws } = latest.current
        const targetId = ws?.publicId || ws?.nanoId
        const cards = [...pending.current]
        pending.current.clear()
        if (!targetId || cards.length === 0) return
        if (!n.trim()) {
            setNameError(true)
            return
        }
        setNameError(false)
        const payload: UpdateWorkspacePayload = {
            name: n.trim(),
            description: d.trim() || null,
            logoUrl: l,
            country: ws?.country || null,
            timezone: ws?.timezone || null,
            currency: ws?.currency || null,
            language: ws?.language || null,
            educationalLevel: parseEducationalLevel(ws?.educationalLevel),
            institutionName: ws?.institutionName || null,
            institutionType: ws?.institutionType || null,
            website: ws?.website || null,
            contactEmail: ws?.contactEmail || null,
            paletteId: p,
            iconId: i || null,
        }
        setStatus((s) => ({ ...s, ...Object.fromEntries(cards.map((c) => [c, { state: "saving" }])) }))
        update.mutate(
            { publicId: targetId, payload },
            {
                onSuccess: () => setStatus((s) => ({ ...s, ...Object.fromEntries(cards.map((c) => [c, savedNow()])) })),
                onError: () => setStatus((s) => ({ ...s, ...Object.fromEntries(cards.map((c) => [c, { state: "idle" }])) })),
            }
        )
    }

    const schedule = (card: CardId, delay: number) => {
        pending.current.add(card)
        clearTimeout(timer.current)
        timer.current = setTimeout(flush, delay)
    }

    const onLogo = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0]
        if (!file) return
        const reader = new FileReader()
        reader.onload = () => {
            if (typeof reader.result !== "string") return
            setLogoUrl(reader.result)
            latest.current.logoUrl = reader.result
            schedule("look", PICK_DELAY_MS)
        }
        reader.readAsDataURL(file)
        event.target.value = ""
    }

    const pickPalette = (id: string) => {
        setPaletteId(id)
        latest.current.paletteId = id
        schedule("look", PICK_DELAY_MS)
    }
    const pickIcon = (id: string) => {
        setIconId(id)
        latest.current.iconId = id
        schedule("look", PICK_DELAY_MS)
    }
    const removeLogo = () => {
        setLogoUrl(null)
        latest.current.logoUrl = null
        schedule("look", PICK_DELAY_MS)
    }

    const palette = lenioPalette.find((p) => p.id === paletteId)

    return (
        <div className="space-y-4">
            <SettingsCard title="Información" status={<SaveStatus status={status.info} />}>
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-3">
                        <Badge variant="outline" className="gap-1.5">
                            {isInstitutional ? <Building2 className="size-3.5" /> : <User className="size-3.5" />}
                            {isInstitutional ? "Espacio institucional" : "Espacio personal"}
                        </Badge>
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="ws-name">Nombre del espacio</Label>
                        <Input
                            id="ws-name"
                            value={name}
                            aria-invalid={nameError}
                            onChange={(e) => {
                                setName(e.target.value)
                                latest.current.name = e.target.value
                                schedule("info", TEXT_DELAY_MS)
                            }}
                            placeholder="Ej. Mi espacio docente"
                        />
                        {nameError && <p className="text-sm text-destructive">El nombre no puede quedar vacío.</p>}
                    </div>
                    <div className="space-y-1.5">
                        <Label htmlFor="ws-desc">Descripción</Label>
                        <Textarea
                            id="ws-desc"
                            value={description}
                            onChange={(e) => {
                                setDescription(e.target.value)
                                latest.current.description = e.target.value
                                schedule("info", TEXT_DELAY_MS)
                            }}
                            rows={3}
                            className="text-sm"
                            placeholder="Para qué usas este espacio."
                        />
                    </div>
                </div>
            </SettingsCard>

            <SettingsCard title="Apariencia" status={<SaveStatus status={status.look} />}>
                <div className="space-y-6">
                    <div className="flex items-center gap-4">
                        <div className="group relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
                            {logoUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={logoUrl} alt={name} className="size-full object-cover" />
                            ) : (
                                <WorkspaceIcon iconId={iconId} size={28} />
                            )}
                            <button
                                type="button"
                                onClick={() => fileRef.current?.click()}
                                className="absolute inset-0 flex cursor-pointer items-center justify-center bg-foreground/50 text-background opacity-0 transition-opacity group-hover:opacity-100"
                                aria-label="Cambiar foto del espacio"
                            >
                                <Camera className="size-5" />
                            </button>
                            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onLogo} />
                        </div>
                        <div className="flex gap-2">
                            <Button type="button" variant="outline" className="h-10 text-sm" onClick={() => fileRef.current?.click()}>
                                {logoUrl ? "Cambiar foto" : "Subir foto"}
                            </Button>
                            {logoUrl && (
                                <Button type="button" variant="ghost" size="icon" aria-label="Quitar foto" onClick={removeLogo}>
                                    <X className="size-4" />
                                </Button>
                            )}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Color</Label>
                        <div className="flex flex-wrap gap-2.5">
                            {lenioPalette.map((item) => {
                                const selected = paletteId === item.id
                                return (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => pickPalette(item.id)}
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
                        {palette && <p className="text-sm text-muted-foreground">{palette.name}</p>}
                    </div>

                    <div className="space-y-2">
                        <Label>Ícono</Label>
                        <IconPicker kind="workspace" value={iconId} onChange={pickIcon} />
                    </div>
                </div>
            </SettingsCard>
        </div>
    )
}
