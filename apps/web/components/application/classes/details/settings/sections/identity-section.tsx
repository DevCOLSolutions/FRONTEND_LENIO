"use client"

import React, { useState } from "react"
import { Check } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Textarea } from "@workspace/ui/components/textarea"
import { cn } from "@workspace/ui/lib/utils"
import { IconPicker } from "@/components/application/icons/icon-picker"
import { ClassStylePreview } from "@/components/application/modals/new-class/steps/step-style"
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

    const handleSave = async (event: React.FormEvent) => {
        event.preventDefault()
        if (!name.trim()) return
        const color = lenioPalette.find((c) => c.id === paletteId) ?? lenioPalette[0]!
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
        <form onSubmit={handleSave} className="flex flex-1 flex-col gap-6">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]">
                <div className="space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="class-name">Nombre de la clase</Label>
                        <Input id="class-name" value={name} onChange={(e) => setName(e.target.value)} />
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="class-description">Descripción</Label>
                        <Textarea id="class-description" value={description} onChange={(e) => setDescription(e.target.value)} className="min-h-20 resize-y text-sm" />
                    </div>

                    <div className="space-y-2">
                        <Label>Color</Label>
                        <div className="flex flex-wrap gap-2">
                            {lenioPalette.map((color) => (
                                <Button
                                    key={color.id}
                                    type="button"
                                    size="icon"
                                    onClick={() => setPaletteId(color.id)}
                                    title={color.name}
                                    aria-label={color.name}
                                    aria-pressed={paletteId === color.id}
                                    className={cn("size-8 rounded-full", paletteId === color.id && "ring-2 ring-ring ring-offset-2 ring-offset-background")}
                                    style={{ backgroundColor: color.hex }}
                                >
                                    {paletteId === color.id && <Check className="size-4" style={{ color: color.text }} />}
                                </Button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Ícono</Label>
                        <IconPicker kind="class" value={iconId} onChange={setIconId} />
                    </div>
                </div>

                <div className="order-first space-y-2 lg:order-none">
                    <Label>Vista previa</Label>
                    <ClassStylePreview formData={{ name, paletteId, iconId, courseIdentifier: "" }} subtitle={[clase.area, clase.grado].filter(Boolean).join(" · ")} />
                </div>
            </div>

            <SettingsFooter>
                <Button type="submit" disabled={!name.trim() || updateClass.isPending}>
                    {updateClass.isPending ? "Guardando…" : "Guardar cambios"}
                </Button>
            </SettingsFooter>
        </form>
    )
}
