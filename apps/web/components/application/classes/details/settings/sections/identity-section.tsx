"use client"

import React, { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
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

    const handleSave = async (event: React.FormEvent) => {
        event.preventDefault()
        if (!name.trim()) return
        const trimmedDescription = description.trim() || null
        try {
            await updateClass.mutateAsync({
                name: name.trim(),
                subject: clase.area,
                grade: clase.grado,
                description: trimmedDescription,
                colorHex: color.hex,
                paletteId: color.id,
                iconId,
                icon: iconId,
            })
            useClaseStore.getState().setActive({
                ...clase,
                nombre: name.trim(),
                name: name.trim(),
                descripcion: trimmedDescription,
                description: trimmedDescription,
                colorHex: color.hex,
                paletteId: color.id,
                iconId,
                icon: iconId,
            })
            notify.success("Guardamos tu clase", "Así se verá en tu lista.")
        } catch (err) {
            notify.error("No pudimos guardar tu clase", getApiErrorMessage(err, "Inténtalo otra vez en un momento."))
        }
    }

    return (
        <form onSubmit={handleSave} className="flex flex-1 flex-col gap-4">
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
                <Row label="Nombre" htmlFor="class-name" help="Con este nombre encuentras tu clase.">
                    <Input id="class-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
                </Row>

                <Row label="Descripción" htmlFor="class-description" help="Opcional. Cuenta en pocas palabras de qué trata.">
                    <Textarea id="class-description" value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-16 resize-y text-sm" />
                </Row>

                <Row label="Color" help="Para distinguirla de un vistazo.">
                    <div className="flex flex-wrap gap-2">
                        {lenioPalette.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => setPaletteId(c.id)}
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
                </Row>

                <Row label="Ícono" help="El dibujo que acompaña a tu clase.">
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button type="button" variant="outline">
                                <WorkspaceIcon iconId={iconId} size={16} />
                                Cambiar ícono
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="w-80">
                            <IconPicker kind="class" value={iconId} onChange={setIconId} />
                        </PopoverContent>
                    </Popover>
                </Row>
            </div>

            <SettingsFooter>
                <Button type="submit" disabled={!name.trim() || updateClass.isPending}>
                    {updateClass.isPending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </SettingsFooter>
        </form>
    )
}

/** Fila de ajuste: qué es y para qué sirve a la izquierda, el control a la derecha. */
function Row({ label, help, htmlFor, children }: { label: string; help: string; htmlFor?: string; children: React.ReactNode }) {
    return (
        <div className="grid gap-2 py-4 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-6">
            <div className="space-y-0.5">
                <Label htmlFor={htmlFor}>{label}</Label>
                <p className="text-xs text-muted-foreground">{help}</p>
            </div>
            <div>{children}</div>
        </div>
    )
}
