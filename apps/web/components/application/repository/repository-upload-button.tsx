"use client"

import { Upload } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { useModalStore } from "@/store/modal-store"

/** Atajo para subir archivos a la carpeta actual, al lado del botón "+": un clic, sin abrir el menú. */
export function RepositoryUploadButton({ parentId }: { parentId: string | null }) {
    const openModal = useModalStore((state) => state.open)
    return (
        <Button type="button" variant="outline" className="h-10 gap-2 bg-card px-4 text-sm" onClick={() => openModal("upload-file", { parentId })}>
            <Upload className="size-4" />
            Subir
        </Button>
    )
}
