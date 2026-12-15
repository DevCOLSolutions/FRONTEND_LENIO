"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { FolderOpen, Trash2 } from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { SettingsRow } from "./settings-block"

export function RepositoryBlock() {
    const { nanoId } = useParams<{ nanoId: string }>()
    return (
        <div className="space-y-3">
            <SettingsRow title="Carpeta Galería" description="Se crea con el espacio y guarda las imágenes. No se puede eliminar.">
                <Button asChild variant="outline" className="h-10 gap-2 text-sm">
                    <Link href={`/w/${nanoId}/repository`}>
                        <FolderOpen className="size-4" />
                        Abrir recursos
                    </Link>
                </Button>
            </SettingsRow>
            <SettingsRow title="Papelera" description="Lo que eliminas se queda aquí hasta que lo borres definitivamente.">
                <Button asChild variant="outline" className="h-10 gap-2 text-sm">
                    <Link href={`/w/${nanoId}/repository/trash`}>
                        <Trash2 className="size-4" />
                        Abrir papelera
                    </Link>
                </Button>
            </SettingsRow>
        </div>
    )
}
