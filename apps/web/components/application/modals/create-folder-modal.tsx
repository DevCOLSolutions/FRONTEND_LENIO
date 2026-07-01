"use client"

import { useState, useTransition } from "react"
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
import { useRepository } from "@/context/context-repository"
import { ColorPicker } from "../color-picker"

export function CreateFolderModal() {
    const { type, data, close } = useModalStore()
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [paletteId, setPaletteId] = useState("forest")
    const [isPending, startTransition] = useTransition()

    const handleCreate = () => {
        const trimmed = name.trim()
        if (!trimmed) return

        startTransition(async () => {
            // cuando el backend esté listo:
            // await createFolder({ name: trimmed, description, paletteId, parentId: currentFolderId })
            console.log("Crear carpeta:", { name: trimmed, description, paletteId, parentId: data.parentId })
            setName("")
            setDescription("")
            setPaletteId("forest")
            close()
        })
    }

    return (
        <Dialog open={type === "create-folder"} onOpenChange={close}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Nueva carpeta</DialogTitle>
                </DialogHeader>

                <div className="flex flex-col gap-5 py-2">

                    {/* Preview */}
                    <div className="flex items-center gap-3">
                        <RepoIcon type="folder" paletteId={paletteId} size={32} />
                        <span className="text-sm font-medium truncate text-muted-foreground">
                            {name || "Sin nombre"}
                        </span>
                    </div>

                    {/* Nombre */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-muted-foreground">Nombre</label>
                        <Input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                            placeholder="Nombre de la carpeta"
                            autoFocus
                        />
                    </div>

                    {/* Descripción */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-muted-foreground">Descripción</label>
                        <Input
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Descripción opcional"
                        />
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
                    <Button onClick={handleCreate} disabled={isPending || !name.trim()}>
                        {isPending ? "Creando..." : "Crear carpeta"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}