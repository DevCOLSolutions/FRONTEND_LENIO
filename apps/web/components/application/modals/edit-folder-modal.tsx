"use client"

import { useState, useEffect, useRef } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@workspace/ui/components/dialog"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useModalStore } from "@/store/modal-store"
import { useRenameNode, useUpdateFolder } from "@/hooks/repository/use-repository-nodes"
import { errorText, fileNotices, folderNotices } from "@/lib/repository-notices"
import { RepoIcon } from "@/lib/repositorio-icons"
import { formatBytes } from "@/lib/bytesFormat"
import { ColorPicker } from "../color-picker"

/**
 * Editar una carpeta (nombre y color) o un archivo o documento (nombre y tamaño).
 */
export function EditFolderModal() {
    const type = useModalStore((state) => state.type)
    const data = useModalStore((state) => state.data)
    const close = useModalStore((state) => state.close)
    const [name, setName] = useState("")
    const [paletteId, setPaletteId] = useState("forest")
    const updateFolder = useUpdateFolder()
    const renameNode = useRenameNode()
    const isPending = updateFolder.isPending || renameNode.isPending
    const nameInput = useRef<HTMLInputElement>(null)

    const isFolder = (data?.resourceType ?? "folder") === "folder"
    const node = data?.node

    useEffect(() => {
        if (type === "edit-folder") {
            // eslint-disable-next-line react-hooks/set-state-in-effect -- precarga los datos de la carpeta al editar
            setName(data.resourceName ?? "")
            setPaletteId(data.paletteId ?? "forest")
        }
    }, [type, data])

    const handleSave = async () => {
        const trimmed = name.trim()
        if (!trimmed || !data?.resourceId || isPending) return

        if (!isFolder) {
            // Un archivo o documento: solo cambia el nombre (la extensión del archivo la cuida el servidor)
            if (trimmed === data.resourceName) return close()
            try {
                const renamed = await renameNode.mutateAsync({ nodeId: data.resourceId, name: trimmed })
                fileNotices.renamed(renamed?.name ?? trimmed, node?.origin === "upload" ? "file" : "document")
                close()
            } catch (err) {
                const text = errorText(err)
                fileNotices.renameFailed(/DuplicateName/i.test(text) ? "duplicate" : /ExtensionChangeNotAllowed/i.test(text) ? "extension" : "other")
            }
            return
        }

        try {
            await updateFolder.mutateAsync({
                folderId: data.resourceId,
                name: trimmed,
                // El servidor reemplaza todo: se mandan los valores actuales de lo que aquí no se edita
                description: node?.description ?? null,
                color: paletteId || null,
                icon: node?.icon ?? null,
            })
            folderNotices.updated({ name: trimmed, paletteId })
            close()
        } catch (err) {
            const text = errorText(err)
            folderNotices.updateFailed(
                /DuplicateName|already exists/i.test(text) ? "duplicate" : /protected|renamed/i.test(text) ? "protected" : "other"
            )
        }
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
                        <span className="min-w-0 flex-1 truncate text-sm font-medium" title={name}>
                            {name || "Sin nombre"}
                        </span>
                    </div>

                    {/* Nombre */}
                    <div className="flex flex-col gap-1.5">
                        <label className="text-xs text-muted-foreground">Nombre</label>
                        <Input
                            ref={nameInput}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && void handleSave()}
                            placeholder={isFolder ? "Nombre de la carpeta" : "Nombre del archivo"}
                            disabled={isFolder && data?.nameLocked}
                            autoFocus={!(isFolder && data?.nameLocked)}
                            onFocus={(e) => {
                                // En un archivo se selecciona solo el nombre, sin la extensión
                                const dot = e.target.value.lastIndexOf(".")
                                if (!isFolder && node?.origin === "upload" && dot > 0) e.target.setSelectionRange(0, dot)
                            }}
                        />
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
                            {node?.description && (
                                <div className="flex flex-col gap-1.5">
                                    <label className="text-xs text-muted-foreground">Descripción</label>
                                    <p className="text-sm break-words text-muted-foreground">{node.description}</p>
                                </div>
                            )}

                            {/* Color */}
                            <div className="flex flex-col gap-2">
                                <label className="text-xs text-muted-foreground">Color</label>
                                <ColorPicker value={paletteId} onChange={setPaletteId} />
                            </div>
                        </>
                    )}
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={close} disabled={isPending}>
                        Cancelar
                    </Button>
                    <Button onClick={() => void handleSave()} disabled={isPending || !name.trim()}>
                        {isPending ? "Guardando..." : "Guardar cambios"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
