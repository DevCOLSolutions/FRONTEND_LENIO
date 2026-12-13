"use client"

import { useState } from "react"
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
import { useCreateFolder } from "@/hooks/repository/use-repository-nodes"
import { sileo } from "sileo"

export function CreateFolderModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const [name, setName] = useState("")
    const [description, setDescription] = useState("")
    const [paletteId, setPaletteId] = useState("forest")

    const createFolderMutation = useCreateFolder()

    const handleCreate = async () => {
        const trimmed = name.trim()
        if (!trimmed) {
            sileo.error({
                title: "Campo requerido",
                description: "Por favor ingresa un nombre para la carpeta.",
            })
            return
        }

        try {
            const parentId =
                data?.parentId && data?.parentId !== "null" && data?.parentId !== ""
                    ? data.parentId
                    : null

            await createFolderMutation.mutateAsync({
                name: trimmed,
                parentPublicId: parentId,
                description: description.trim() || null,
                color: paletteId || null,
                icon: null,
            })

            sileo.success({
                title: "Carpeta creada",
                description: `La carpeta "${trimmed}" ha sido creada exitosamente.`,
            })

            setName("")
            setDescription("")
            setPaletteId("forest")
            close()
        } catch (err) {
            const error = err as { response?: { data?: { message?: string } }; message?: string }
            sileo.error({
                title: "Error al crear carpeta",
                description:
                    error?.response?.data?.message ||
                    error?.message ||
                    "No se pudo crear la carpeta en este momento.",
            })
        }
    }

    const isPending = createFolderMutation.isPending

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
                            onKeyDown={(e) => e.key === "Enter" && !isPending && handleCreate()}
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
                    <Button
                        onClick={handleCreate}
                        disabled={isPending || !name.trim()}
                        className="!bg-[#19303E] !text-white"
                    >
                        {isPending ? "Creando..." : "Crear carpeta"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}