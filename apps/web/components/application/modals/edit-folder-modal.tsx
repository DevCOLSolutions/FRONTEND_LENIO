"use client"

import { useState, useEffect, useTransition } from "react"
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useModalStore } from "@/store/modal-store"
import { RepoIcon } from "@/lib/repositorio-icons"
import { ColorPicker } from "../color-picker"

export function EditFolderModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const [name, setName] = useState("")
    const [paletteId, setPaletteId] = useState("forest")
    const [isPending, startTransition] = useTransition()

    useEffect(() => {
        if (type === "edit-folder") {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- precarga los datos de la carpeta al editar
            setName(data.resourceName ?? "")
            setPaletteId(data.paletteId ?? "forest")
        }
    }, [type, data])

    const handleSave = () => {
        const trimmed = name.trim()
        if (!trimmed) return

        startTransition(async () => {
            // cuando el backend esté listo:
            // await updateFolder({ id: data.resourceId!, name: trimmed, paletteId })
            console.log("Actualizar carpeta:", data.resourceId, { name: trimmed, paletteId })
            close()
        })
    }

    return (
        <Dialog open={type === "edit-folder"} onOpenChange={close}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Editar carpeta</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-5 py-2">
                    {/* Preview */}
                    <div className="flex items-center gap-3">
                        <RepoIcon type="folder" paletteId={paletteId} size={32} />
                        <span className="text-sm font-medium truncate">
                            {name || "Sin nombre"}
                        </span>
                    </div>

                    {/* Nombre */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-muted-foreground">Nombre</label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleSave()}
                            placeholder="Nombre de la carpeta"
                            disabled={data?.nameLocked}
                            autoFocus={!data?.nameLocked}
                        />
                        {data?.nameLocked && (
                            <p className="text-xs text-muted-foreground">
                                Esta carpeta la crea el sistema para la clase y no se puede renombrar.
                            </p>
                        )}
                    </div>

                    {/* Descripción harcodeada */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-muted-foreground">Descripción</label>
                        <p className="text-sm text-muted-foreground">
                            Sin descripción disponible aún.
                        </p>
                    </div>

                    {/* Color */}
                    <div className="flex flex-col gap-2">
                        <label className="text-xs text-muted-foreground">Color</label>
                        <ColorPicker value={paletteId} onChange={setPaletteId} />
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={close} disabled={isPending}>
                        Cancelar
                    </Button>
                    <Button onClick={handleSave} disabled={isPending || !name.trim()}>
                        {isPending ? "Guardando..." : "Guardar cambios"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}