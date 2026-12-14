"use client"

import { useState } from "react"
import { useDraggable } from "@dnd-kit/core"
import { ImageIcon, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { ConfirmDialog } from "@workspace/ui/components/confirm-dialog"
import type { GalleryImage } from "@/types/builderTemplate/image-gallery"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { useImageGallery } from "./use-image-gallery"
import GalleryUploadButton from "./gallery-upload-button"

/** Pestaña Imágenes de la biblioteca: subir, ver miniaturas, arrastrar al lienzo o tocar para insertar. */
export default function GalleryPanel() {
    const { images, upload, remove, isLoading, isUploading } = useImageGallery()
    const [toDelete, setToDelete] = useState<GalleryImage | null>(null)
    const root = useTemplateBuilderStore((s) => s.root)
    const insertarImagen = useTemplateBuilderStore((s) => s.insertarImagen)

    const insert = (image: GalleryImage) => {
        if (root) insertarImagen(image)
    }

    return (
        <div className="flex flex-col gap-3">
            <GalleryUploadButton onFiles={(files) => void upload(files)} uploading={isUploading} />

            {isLoading ? (
                <p className="py-6 text-center text-xs text-muted-foreground">Cargando imágenes…</p>
            ) : images.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                    {images.map((image) => (
                        <GalleryThumb key={image.id} image={image} onInsert={insert} onDelete={() => setToDelete(image)} />
                    ))}
                </div>
            ) : (
                <div className="mt-2 flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-6 text-center">
                    <ImageIcon className="mb-2 size-6 text-muted-foreground/60" />
                    <p className="text-xs font-semibold text-foreground">Aún no hay imágenes</p>
                    <p className="mt-1 max-w-[190px] text-xs text-muted-foreground">
                        Sube las imágenes que uses en tus documentos y arrástralas al lienzo.
                    </p>
                </div>
            )}

            <ConfirmDialog
                open={toDelete !== null}
                onOpenChange={(next) => { if (!next) setToDelete(null) }}
                title="Eliminar imagen"
                description={`«${toDelete?.nombre ?? ""}» va a la papelera del repositorio. Los documentos que la usen dejarán de mostrarla.`}
                confirmLabel="Eliminar"
                variant="destructive"
                onConfirm={() => {
                    if (toDelete) remove(toDelete.id)
                    setToDelete(null)
                }}
            />
        </div>
    )
}

interface GalleryThumbProps {
    image: GalleryImage
    onInsert: (image: GalleryImage) => void
    onDelete: () => void
}

function GalleryThumb({ image, onInsert, onDelete }: GalleryThumbProps) {
    const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
        id: `gallery-${image.id}`,
        data: { isGalleryImage: true, image },
    })

    return (
        <div className="group relative">
            <button
                ref={setNodeRef}
                type="button"
                title={`${image.nombre}: arrastra al documento o toca para insertar`}
                onClick={() => onInsert(image)}
                {...attributes}
                {...listeners}
                className={`flex w-full cursor-grab flex-col gap-1 rounded-lg border bg-card p-1.5 text-left transition-all select-none hover:border-primary/50 active:cursor-grabbing ${
                    isDragging ? "border-dashed border-primary opacity-30" : "border-border"
                }`}
            >
                <span className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-muted/40">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={image.src} alt={image.nombre} draggable={false} className="max-h-full max-w-full object-contain" />
                </span>
                <span className="truncate px-0.5 text-xs text-muted-foreground">{image.nombre}</span>
            </button>
            <Button
                type="button"
                variant="secondary"
                size="icon"
                title="Eliminar imagen"
                onClick={onDelete}
                className="absolute top-2 right-2 size-6 text-destructive opacity-0 shadow-xs transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
            >
                <Trash2 className="size-3.5" />
            </Button>
        </div>
    )
}
