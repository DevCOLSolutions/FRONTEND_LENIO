"use client"

import { useState, useEffect, useTransition } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useModalStore } from "@/store/modal-store"
import { RepoIcon } from "@/lib/repositorio-icons"
import { formatBytes } from "@/lib/bytesFormat"
import { ColorPicker } from "../color-picker"

/**
 * Propiedades de una carpeta (nombre y color) o de un archivo (solo se muestran: renombrar archivos todavía no existe en el servidor).
 */
export function EditFolderModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const [name, setName] = useState("")
    const [paletteId, setPaletteId] = useState("forest")
    const [isPending, startTransition] = useTransition()

    const isFolder = (data?.resourceType ?? "folder") === "folder"
    const node = data?.node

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
            <DialogContent className="grid-cols-[minmax(0,1fr)] sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{isFolder ? "Editar carpeta" : "Propiedades del archivo"}</DialogTitle>
                </DialogHeader>

                <div className="flex min-w-0 flex-col gap-5 py-2">
                    {/* Vista previa */}
                    <div className="flex min-w-0 items-center gap-3">
                        {isFolder ? (
                            <RepoIcon type="folder" paletteId={paletteId} size={32} />
                        ) : (
                            <RepoIcon type={data?.resourceType ?? "document"} size={32} file={node ?? { name: data?.resourceName ?? "" }} />
                        )}
                        <span className="min-w-0 flex-1 truncate text-sm font-medium" title={isFolder ? name : data?.resourceName}>
                            {(isFolder ? name : data?.resourceName) || "Sin nombre"}
                        </span>
                    </div>

                    {/* Nombre */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-muted-foreground">Nombre</label>
                        {isFolder ? (
                            <Input
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSave()}
                                placeholder="Nombre de la carpeta"
                                disabled={data?.nameLocked}
                                autoFocus={!data?.nameLocked}
                            />
                        ) : (
                            <p className="text-sm break-words text-foreground">{data?.resourceName}</p>
                        )}
                        {isFolder && data?.nameLocked && (
                            <p className="text-xs text-muted-foreground">Esta carpeta la crea Lenio para la clase y no se puede renombrar.</p>
                        )}
                    </div>

                    {!isFolder && (node?.sizeInBytes ?? data?.sizeInBytes) != null && (
                        <div className="flex flex-col gap-1.5">
                            <label className="text-xs text-muted-foreground">Tamaño</label>
                            <p className="text-sm text-foreground">{formatBytes((node?.sizeInBytes ?? data?.sizeInBytes) as number)}</p>
                        </div>
                    )}

                    {isFolder && (
                        <>
                            {/* Descripción harcodeada */}
                            <div className="flex flex-col gap-1.5">
                                <label className="text-xs text-muted-foreground">Descripción</label>
                                <p className="text-sm text-muted-foreground">Sin descripción disponible aún.</p>
                            </div>

                            {/* Color */}
                            <div className="flex flex-col gap-2">
                                <label className="text-xs text-muted-foreground">Color</label>
                                <ColorPicker value={paletteId} onChange={setPaletteId} />
                            </div>
                        </>
                    )}
                </div>

                <DialogFooter>
                    {isFolder ? (
                        <>
                            <Button variant="outline" onClick={close} disabled={isPending}>
                                Cancelar
                            </Button>
                            <Button onClick={handleSave} disabled={isPending || !name.trim()}>
                                {isPending ? "Guardando..." : "Guardar cambios"}
                            </Button>
                        </>
                    ) : (
                        <Button variant="outline" onClick={close}>
                            Cerrar
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
