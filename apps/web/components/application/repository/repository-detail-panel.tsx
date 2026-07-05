"use client"

import { Share2, SquarePen, Trash2, X } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { cn } from "@workspace/ui/lib/utils"
import { RepoIcon } from "@/lib/repositorio-icons"
import { formatDate } from "@/lib/dateFormat"
import { formatBytes } from "@/lib/bytesFormat"
import { Avatar, AvatarFallback } from "@workspace/ui/components/avatar"
import { useRepository } from "@/context/context-repository"
import { InlineEdit } from "@workspace/ui/components/InlineEdit"
import { useModalStore } from "@/store/modal-store"
import { RepoNode } from "@/types/RepoNode"

interface RepositoryDetailPanelProps {
    selected: RepoNode | null
    onClose: () => void
}

export function RepositoryDetailPanel({ selected, onClose }: RepositoryDetailPanelProps) {
    const { open } = useModalStore()

    const handleRename = async (newName: string) => {
        // cuando el backend esté listo:
        // await renameItem({ id: selected.id, name: newName })
        console.log("Renombrar:", selected?.id, "→", newName)
    }

    return (
        <div className={cn(
            "absolute right-0 top-32 border-t h-full w-88 bg-background border-l shadow-lg transition-transform duration-300 ease-in-out flex flex-col",
            selected ? "translate-x-0" : "translate-x-full"
        )}>
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b">
                <span className="text-sm font-medium">Detalles</span>
                <Button variant="ghost" size="icon" onClick={onClose}>
                    <X className="size-4" />
                </Button>
            </div>

            {selected && (
                <>
                    {/* Ícono y nombre editable */}
                    <div className="flex items-center gap-3 py-6 px-4 border-b">
                        <div className="icon">
                            <RepoIcon
                                type={selected.type}
                                paletteId={selected.paletteId}
                                size={48} />
                        </div>
                        <div className="desc w-fit">
                            <InlineEdit
                                value={selected.name}
                                onSave={handleRename}
                                as="p"
                                className="text-lg font-medium "
                                inputClassName="text-lg "
                                placeholder="Sin nombre"
                            />
                            <p className="text-xs text-muted-foreground">Descripción</p>
                        </div>


                    </div>

                    {/* Metadata */}
                    <div className="flex flex-col  overflow-y-auto w-full">
                        {/* Acciones */}
                        <div className="flex items-center justify-center gap-2  mx-auto w-full p-4 border-b">
                            <Button
                                onClick={() => open("edit-folder", {
                                    resourceId: selected.id,
                                    resourceName: selected.name,
                                    resourceType: selected.type,
                                    paletteId: selected.paletteId,
                                })}

                                className="" variant="outline">
                                <SquarePen className="mr-2 size-4" />
                                Propiedades
                            </Button>

                            <Button
                                className=""
                                variant="outline"
                                onClick={() => open("share", {
                                    resourceId: selected.id,
                                    resourceName: selected.name,
                                    resourceType: selected.type,

                                })}
                            >
                                <Share2 className="mr-2 size-4" />
                                Compartir
                            </Button>

                            <Button
                                className=""
                                variant="destructive"
                                size="icon"
                                onClick={() => open("delete", {
                                    resourceId: selected.id,
                                    resourceName: selected.name,
                                    resourceType: selected.type,
                                })}
                            >
                                <Trash2 className=" size-4" />
                            </Button>
                        </div>

                        <div className="space-y-2 text-sm p-4">
                            <span className="text-xs uppercase tracking-wide text-muted-foreground">
                                Propietario
                            </span>
                            <div className="space-y-3 mt-2">


                                <div className="flex items-center gap-3 rounded-lg border p-3">
                                    <Avatar className="size-8">
                                        <AvatarFallback>
                                            {selected.owner.name.charAt(0)}
                                        </AvatarFallback>
                                    </Avatar>

                                    <div className="flex flex-col">
                                        <span className="font-medium">
                                            {selected.owner.name}
                                        </span>
                                        <span className="text-xs text-muted-foreground">
                                            Propietario del recurso
                                        </span>
                                    </div>
                                </div>
                            </div>


                        </div>

                        {/* Información */}
                        <div className=" text-sm p-4 ">
                            <span className="text-xs  uppercase tracking-wide text-muted-foreground">
                                Información
                            </span>
                            <div className="space-y-2 mt-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Tipo</span>
                                    <span className="font-medium capitalize">
                                        {selected.type}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Tamaño</span>
                                    <span className="font-medium">
                                        {formatBytes(selected.size)}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Modificado</span>
                                    <span className="font-medium">
                                        {formatDate(selected.modifiedAt)}
                                    </span>
                                </div>
                            </div>
                        </div>


                    </div>
                </>
            )
            }
        </div >
    )
}