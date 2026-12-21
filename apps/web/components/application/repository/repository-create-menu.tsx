"use client"

import React, { useState } from "react"
import { ArrowLeft, Folder, Plus, Upload } from "lucide-react"
import { cn } from "@workspace/ui/lib/utils"
import { folderNotices } from "@/lib/repository-notices"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { useModalStore } from "@/store/modal-store"
import { useCreateFolder, useRepositoryNodeDetail } from "@/hooks/repository/use-repository-nodes"
import { useCreateBlankDocument } from "@/hooks/builderTemplate/use-create-blank-document"
import { TEMPLATE_KINDS } from "@/lib/builderTemplate/template-kind"
import { ColorPicker } from "../color-picker"

interface RepositoryCreateMenuProps {
    parentId: string | null
    /** Botón que abre el menú. Por defecto, un botón con "+". */
    trigger?: React.ReactNode
    align?: "start" | "center" | "end"
    /** Si el menú ofrece "Subir archivo". Se oculta donde ya hay un botón de subir a la vista. */
    showUpload?: boolean
}

const DEFAULT_PALETTE = "forest"

/**
 * Menú "+" del repositorio: lista las acciones de creación y, al elegir
 * "Carpeta", muestra el formulario dentro del mismo menú (sin modal).
 */
export function RepositoryCreateMenu({ parentId, trigger, align = "end", showUpload = true }: RepositoryCreateMenuProps) {
    const openModal = useModalStore((state) => state.open)
    const createFolder = useCreateFolder()
    const { data: parentNode } = useRepositoryNodeDetail(parentId)
    const { create: createDocument, isCreating: isCreatingDocument } = useCreateBlankDocument()

    const [menuOpen, setMenuOpen] = useState(false)
    const [mode, setMode] = useState<"menu" | "folder">("menu")
    const [name, setName] = useState("")
    const [paletteId, setPaletteId] = useState(DEFAULT_PALETTE)

    const reset = () => {
        setMode("menu")
        setName("")
        setPaletteId(DEFAULT_PALETTE)
    }

    const handleOpenChange = (next: boolean) => {
        setMenuOpen(next)
        if (!next) reset()
    }

    const handleCreate = async () => {
        const trimmed = name.trim()
        if (!trimmed || createFolder.isPending) return

        try {
            const created = await createFolder.mutateAsync({
                name: trimmed,
                parentPublicId: parentId,
                description: null,
                color: paletteId || null,
                icon: null,
            })
            folderNotices.created(
                { name: created?.name ?? trimmed, paletteId: created?.paletteId ?? paletteId, color: created?.color },
                trimmed,
                parentNode ? { name: parentNode.name } : null
            )
            handleOpenChange(false)
        } catch (err) {
            const error = err as { response?: { data?: { message?: string } }; message?: string }
            const text = `${error?.response?.data?.message ?? ""} ${error?.message ?? ""}`
            folderNotices.failed(/already exists|DuplicateName/i.test(text))
        }
    }

    return (
        <DropdownMenu open={menuOpen} onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
                {trigger ?? (
                    <Button size="icon" className="size-10" aria-label="Crear">
                        <Plus className="size-4" />
                    </Button>
                )}
            </DropdownMenuTrigger>

            <DropdownMenuContent align={align} className={mode === "folder" ? "w-72" : "w-56"}>
                {mode === "menu" ? (
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Crear</DropdownMenuLabel>
                        {/* preventDefault evita que el menú se cierre: el formulario aparece adentro */}
                        <DropdownMenuItem
                            onSelect={(e) => {
                                e.preventDefault()
                                setMode("folder")
                            }}
                        >
                            <Folder className="size-4" />
                            Carpeta
                        </DropdownMenuItem>
                        {showUpload && (
                            <DropdownMenuItem onClick={() => openModal("upload-file", { parentId })}>
                                <Upload className="size-4" />
                                Subir archivo
                            </DropdownMenuItem>
                        )}
                        <DropdownMenuSeparator />
                        <DropdownMenuLabel>Lenio Lab</DropdownMenuLabel>
                        {/* Cada clase de documento con su color; se abre directo en el lienzo. */}
                        {TEMPLATE_KINDS.map((k) => (
                            <DropdownMenuItem key={k.value} disabled={isCreatingDocument} onClick={() => createDocument(k.value)} className={cn(k.hoverClass)}>
                                <k.icon className={cn("size-4", k.accent.text)} />
                                {k.label}
                            </DropdownMenuItem>
                        ))}
                    </DropdownMenuGroup>
                ) : (
                    <form
                        className="flex flex-col gap-4 p-2"
                        onSubmit={(e) => {
                            e.preventDefault()
                            handleCreate()
                        }}
                        // El menú captura el teclado para buscar opciones; el formulario lo necesita para escribir
                        onKeyDown={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center gap-2">
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon-sm"
                                onClick={() => setMode("menu")}
                                aria-label="Volver"
                            >
                                <ArrowLeft className="size-4" />
                            </Button>
                            <span className="text-sm font-medium">Nueva carpeta</span>
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <label htmlFor="new-folder-name" className="text-xs text-muted-foreground">
                                Nombre
                            </label>
                            <Input
                                id="new-folder-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Nombre de la carpeta"
                                autoFocus
                            />
                        </div>

                        <div className="flex flex-col gap-1.5">
                            <span className="text-xs text-muted-foreground">Color</span>
                            <ColorPicker value={paletteId} onChange={setPaletteId} />
                        </div>

                        <Button type="submit" disabled={createFolder.isPending || !name.trim()}>
                            {createFolder.isPending ? "Creando..." : "Crear carpeta"}
                        </Button>
                    </form>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
