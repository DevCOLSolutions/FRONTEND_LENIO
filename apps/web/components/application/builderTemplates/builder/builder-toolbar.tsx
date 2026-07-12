import { Button } from "@workspace/ui/components/button"
import { Undo2, Redo2, ZoomIn, ZoomOut, Eye, Save, UploadCloud } from "lucide-react"

interface BuilderToolbarProps {
    nombreTemplate: string
    zoom: number
    puedeDeshacer: boolean
    puedeRehacer: boolean
    guardando?: boolean
    onUndo: () => void
    onRedo: () => void
    onZoomIn: () => void
    onZoomOut: () => void
    onPreview: () => void
    onGuardar: () => void
    onPublicar: () => void
}

export default function BuilderToolbar({
    nombreTemplate,
    zoom,
    puedeDeshacer,
    puedeRehacer,
    guardando,
    onUndo,
    onRedo,
    onZoomIn,
    onZoomOut,
    onPreview,
    onGuardar,
    onPublicar,
}: BuilderToolbarProps) {
    return (
        <div className="h-14 border-b flex items-center justify-between px-4 shrink-0 bg-background">
            <div className="flex items-center gap-3">
                <span className="text-sm font-medium truncate max-w-[240px]">{nombreTemplate}</span>
                {guardando && <span className="text-xs text-muted-foreground">Guardando...</span>}
            </div>

            <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" disabled={!puedeDeshacer} onClick={onUndo}>
                    <Undo2 className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" disabled={!puedeRehacer} onClick={onRedo}>
                    <Redo2 className="size-4" />
                </Button>

                <div className="w-px h-5 bg-border mx-1" />

                <Button variant="ghost" size="icon" onClick={onZoomOut}>
                    <ZoomOut className="size-4" />
                </Button>
                <span className="text-xs text-muted-foreground w-10 text-center">{Math.round(zoom * 100)}%</span>
                <Button variant="ghost" size="icon" onClick={onZoomIn}>
                    <ZoomIn className="size-4" />
                </Button>
            </div>

            <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="gap-1.5" onClick={onPreview}>
                    <Eye className="size-4" />
                    Vista previa
                </Button>
                <Button variant="outline" size="sm" className="gap-1.5" onClick={onGuardar}>
                    <Save className="size-4" />
                    Guardar borrador
                </Button>
                <Button size="sm" className="gap-1.5" onClick={onPublicar}>
                    <UploadCloud className="size-4" />
                    Publicar
                </Button>
            </div>
        </div>
    )
}