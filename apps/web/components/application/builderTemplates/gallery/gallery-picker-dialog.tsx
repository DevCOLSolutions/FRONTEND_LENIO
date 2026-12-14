"use client"

import { ImageIcon } from "lucide-react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@workspace/ui/components/dialog"
import type { GalleryImage } from "@/types/builderTemplate/image-gallery"
import { useImageGallery } from "./use-image-gallery"
import GalleryUploadButton from "./gallery-upload-button"

interface GalleryPickerDialogProps {
    open: boolean
    onOpenChange: (open: boolean) => void
    onSelect: (image: GalleryImage) => void
}

/** Elegir una imagen de la galería (o subir una nueva) para un bloque Imagen. */
export default function GalleryPickerDialog({ open, onOpenChange, onSelect }: GalleryPickerDialogProps) {
    const { images, upload, isLoading, isUploading } = useImageGallery()

    const pick = (image: GalleryImage) => {
        onSelect(image)
        onOpenChange(false)
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-xl">
                <DialogHeader>
                    <DialogTitle>Galería de imágenes</DialogTitle>
                    <DialogDescription>Elige una imagen para este bloque o sube una nueva.</DialogDescription>
                </DialogHeader>

                <GalleryUploadButton
                    uploading={isUploading}
                    onFiles={(files) => {
                        void upload(files).then((saved) => {
                            // Subir una sola imagen desde aquí es casi siempre para usarla enseguida.
                            if (saved.length === 1) pick(saved[0]!)
                        })
                    }}
                />

                {isLoading ? (
                    <p className="py-6 text-center text-xs text-muted-foreground">Cargando imágenes…</p>
                ) : images.length > 0 ? (
                    <div className="grid max-h-80 grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
                        {images.map((image) => (
                            <button
                                key={image.id}
                                type="button"
                                title={image.nombre}
                                onClick={() => pick(image)}
                                className="flex flex-col gap-1 rounded-lg border bg-card p-1.5 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
                            >
                                <span className="flex aspect-square items-center justify-center overflow-hidden rounded-md bg-muted/40">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={image.src} alt={image.nombre} className="max-h-full max-w-full object-contain" />
                                </span>
                                <span className="truncate px-0.5 text-xs text-muted-foreground">{image.nombre}</span>
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed bg-muted/20 p-8 text-center">
                        <ImageIcon className="mb-2 size-6 text-muted-foreground/60" />
                        <p className="text-xs font-semibold text-foreground">Aún no hay imágenes</p>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    )
}
