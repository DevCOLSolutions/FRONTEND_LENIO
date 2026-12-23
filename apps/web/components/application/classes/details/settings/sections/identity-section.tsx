"use client"

import React, { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Popover, PopoverContent, PopoverTrigger } from "@workspace/ui/components/popover"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { IconPicker } from "@/components/application/icons/icon-picker"
import { WorkspaceIcon } from "@/components/application/workspace/workspace-icons"
import { useUpdateClass } from "@/hooks/classes/use-update-class"
import { lenioPalette } from "@/lib/palette"
import { getApiErrorMessage } from "@/lib/api/translator"
import { useClaseStore } from "@/store/class-store"
import { notify } from "@/store/alert-store"
import type { Clase } from "@/types/classes"
import { SettingsFooter } from "../settings-footer"
import { SettingsRow } from "../settings-row"
import { SaveStatus } from "../save-status"
import { useAutosave } from "../use-autosave"

export function IdentitySection({ clase }: { clase: Clase }) {
    const classId = clase.id || clase.nanoId
    const updateClass = useUpdateClass(classId)

    const [name, setName] = useState(clase.nombre)
    const [description, setDescription] = useState(clase.descripcion || "")
    const [paletteId, setPaletteId] = useState(
        () => (lenioPalette.find((c) => c.id === clase.paletteId || c.hex === clase.colorHex) ?? lenioPalette[0]!).id
    )
    const [iconId, setIconId] = useState(clase.iconId || "book")

    const color = lenioPalette.find((c) => c.id === paletteId) ?? lenioPalette[0]!

    const autosave = useAutosave((err) => notify.error("No pudimos guardar tu clase", getApiErrorMessage(err, "Inténtalo otra vez en un momento.")))

    const save = (patch: Partial<{ name: string; description: string; paletteId: string; iconId: string }>, delay = 0) => {
        const next = { name, description, paletteId, iconId, ...patch }
        if (!next.name.trim()) return autosave.hold("Escribe un nombre para guardar")
        const nextColor = lenioPalette.find((c) => c.id === next.paletteId) ?? lenioPalette[0]!
        const changes = {
            colorHex: nextColor.hex,
            paletteId: nextColor.id,
            iconId: next.iconId,
            icon: next.iconId,
        }
        const trimmedName = next.name.trim()
        const trimmedDescription = next.description.trim() || null
        autosave.schedule(async () => {
            await updateClass.mutateAsync({ name: trimmedName, subject: clase.area, grade: clase.grado, description: trimmedDescription, ...changes })
            useClaseStore.getState().setActive({
                ...(useClaseStore.getState().active ?? clase),
                nombre: trimmedName,
                name: trimmedName,
                descripcion: trimmedDescription,
                description: trimmedDescription,
                ...changes,
            })
        }, delay)
    }

    return (
        <div className="flex flex-1 flex-col gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-border bg-card p-3">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-lg" style={{ backgroundColor: color.hex }}>
                    <span className="flex size-8 items-center justify-center rounded-md bg-card text-foreground">
                        <WorkspaceIcon iconId={iconId} size={18} />
                    </span>
                </span>
                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-foreground">{name.trim() || "Tu clase"}</p>
                    <p className="truncate text-xs text-muted-foreground">{[clase.area, clase.grado].filter(Boolean).join(" · ")}</p>
                </div>
                <p className="hidden text-xs text-muted-foreground sm:block">Así se ve en tu lista</p>
            </div>

            <div className="divide-y divide-border">
                <SettingsRow label="Nombre" htmlFor="class-name" help="Con este nombre encuentras tu clase.">
                    <Input id="class-name" value={name} maxLength={100} onChange={(e) => {
                        setName(e.target.value)
                        save({ name: e.target.value }, 800)
                    }} />
                </SettingsRow>

                <SettingsRow label="Descripción" htmlFor="class-description" help="Opcional. Cuenta en pocas palabras de qué trata.">
                    <Textarea id="class-description" value={description} onChange={(e) => {
                        setDescription(e.target.value)
                        save({ description: e.target.value }, 800)
                    }} className="min-h-16 resize-y text-sm" />
                </SettingsRow>

                <SettingsRow label="Color" help="Para distinguirla de un vistazo.">
                    <div className="flex flex-wrap gap-2">
                        {lenioPalette.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => {
                                    setPaletteId(c.id)
                                    save({ paletteId: c.id })
                                }}
                                title={c.name}
                                aria-label={c.name}
                                aria-pressed={paletteId === c.id}
                                className={cn("flex size-6 cursor-pointer items-center justify-center rounded-full", paletteId === c.id && "ring-2 ring-ring ring-offset-2 ring-offset-background")}
                                style={{ backgroundColor: c.hex }}
                            >
                                {paletteId === c.id && <Check className="size-3.5" style={{ color: c.text }} />}
                            </button>
                        ))}
                    </div>
                </SettingsRow>

                <SettingsRow label="Ícono" help="El dibujo que acompaña a tu clase.">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button type="button" variant="outline">
                                <WorkspaceIcon iconId={iconId} size={16} />
                                Cambiar ícono
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-80">
                            <IconPicker kind="class" value={iconId} onChange={(id) => {
                                setIconId(id)
                                save({ iconId: id })
                            }} />
                        </PopoverContent>
                    </Popover>
                </SettingsRow>
            </div>

            <SettingsFooter>
                <SaveStatus state={autosave.state} onRetry={autosave.retry} />
            </SettingsFooter>
        </div>
    )
}
