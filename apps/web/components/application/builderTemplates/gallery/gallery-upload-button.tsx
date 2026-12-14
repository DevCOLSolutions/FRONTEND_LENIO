"use client"

import { useRef } from "react"
import { Upload } from "lucide-react"
import { Button } from "@workspace/ui/components/button"

interface GalleryUploadButtonProps {
    onFiles: (files: FileList) => void
    uploading?: boolean
}

/** Botón que abre el selector de archivos para subir una o varias imágenes. */
export default function GalleryUploadButton({ onFiles, uploading = false }: GalleryUploadButtonProps) {
    const inputRef = useRef<HTMLInputElement>(null)

    return (
        <>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => {
                    if (e.target.files?.length) onFiles(e.target.files)
                    e.target.value = ""
                }}
            />
            <Button type="button" variant="outline" className="w-full gap-2" disabled={uploading} onClick={() => inputRef.current?.click()}>
                <Upload className="size-4" />
                {uploading ? "Subiendo…" : "Subir imágenes"}
            </Button>
        </>
    )
}
