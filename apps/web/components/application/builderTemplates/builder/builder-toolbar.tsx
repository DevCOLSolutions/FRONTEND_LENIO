import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Eye,
  Save,
  UploadCloud,
  ArrowLeft,
  CalendarSync,
  FileCheck,
  Megaphone,
} from "lucide-react"

interface BuilderToolbarProps {
  nombreTemplate: string
  generationStrategy?: "informativo" | "periodico" | "unico"
  frecuencia?: string
  status?: "draft" | "published" | "archived"
  isDirty?: boolean
  zoom: number
  fitZoom?: boolean
  onFitZoom?: () => void
  puedeDeshacer: boolean
  puedeRehacer: boolean
  guardando?: boolean
  publicando?: boolean
  onVolver?: () => void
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
  generationStrategy,
  frecuencia,
  status = "draft",
  isDirty = false,
  zoom,
  fitZoom = false,
  onFitZoom,
  puedeDeshacer,
  puedeRehacer,
  guardando,
  publicando,
  onVolver,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onPreview,
  onGuardar,
  onPublicar,
}: BuilderToolbarProps) {
  return (
    <div className="h-16 border-b flex items-center justify-between px-4 shrink-0 bg-background z-20">
      {/* Left: Back & Title */}
      <div className="flex items-center gap-3 min-w-0">
        {onVolver && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onVolver}
            className="h-10 gap-1 px-2 text-sm text-muted-foreground hover:text-foreground shrink-0"
          >
            <ArrowLeft className="size-3.5" />
            <span className="hidden sm:inline">Formatos</span>
          </Button>
        )}

        <div className="h-4 w-px bg-border hidden sm:block" />

        <div className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-semibold truncate max-w-[220px] text-slate-900" title={nombreTemplate}>
            {nombreTemplate}
          </span>
          <Badge
            variant="outline"
            className={
              status === "published"
                ? "bg-emerald-50 text-emerald-700 border-emerald-200 text-xs font-medium"
                : "bg-amber-50 text-amber-700 border-amber-200 text-xs font-medium"
            }
          >
            {status === "published" ? "Publicado" : "Borrador"}
          </Badge>
          {generationStrategy === "periodico" && (
            <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs font-medium hidden md:inline-flex items-center gap-1">
              <CalendarSync className="size-2.5" />
              <span>Periódico{frecuencia ? ` (${frecuencia})` : ""}</span>
            </Badge>
          )}
          {generationStrategy === "unico" && (
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200 text-xs font-medium hidden md:inline-flex items-center gap-1">
              <FileCheck className="size-2.5" />
              <span>Diligenciamiento Único</span>
            </Badge>
          )}
          {generationStrategy === "informativo" && (
            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200 text-xs font-medium hidden md:inline-flex items-center gap-1">
              <Megaphone className="size-2.5" />
              <span>Informativo</span>
            </Badge>
          )}
          {isDirty && (
            <span className="text-xs text-amber-600 font-medium hidden md:inline">
              (Cambios sin guardar)
            </span>
          )}
          {guardando && (
            <span className="text-xs text-muted-foreground animate-pulse hidden md:inline">
              Guardando...
            </span>
          )}
        </div>
      </div>

      {/* Center: History & Zoom */}
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          disabled={!puedeDeshacer}
          onClick={onUndo}
          title="Deshacer (Ctrl+Z)"
          className="size-10"
        >
          <Undo2 className="size-3.5" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          disabled={!puedeRehacer}
          onClick={onRedo}
          title="Rehacer (Ctrl+Y)"
          className="size-10"
        >
          <Redo2 className="size-3.5" />
        </Button>

        <div className="w-px h-4 bg-border mx-1" />

        <Button
          variant="ghost"
          size="icon"
          onClick={onZoomOut}
          title="Alejar"
          className="size-10"
        >
          <ZoomOut className="size-3.5" />
        </Button>
        <span className="text-sm text-muted-foreground w-12 text-center font-mono select-none">
          {Math.round(zoom * 100)}%
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={onZoomIn}
          title="Acercar"
          className="size-10"
        >
          <ZoomIn className="size-3.5" />
        </Button>
        <Button
          variant={fitZoom ? "secondary" : "ghost"}
          size="icon"
          onClick={onFitZoom}
          title="Ajustar al ancho"
          className="size-10"
        >
          <Maximize2 className="size-3.5" />
        </Button>
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 h-10 text-sm font-medium"
          onClick={onPreview}
        >
          <Eye className="size-3.5" />
          <span className="hidden sm:inline">Vista previa</span>
        </Button>
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 h-10 text-sm font-medium"
          onClick={onGuardar}
          disabled={guardando}
        >
          <Save className="size-3.5" />
          <span>{guardando ? "Guardando..." : "Guardar borrador"}</span>
        </Button>
        <Button
          size="sm"
          className="gap-1.5 h-10 text-sm font-medium bg-slate-900 text-white hover:bg-slate-800"
          onClick={onPublicar}
          disabled={publicando}
        >
          <UploadCloud className="size-3.5" />
          <span>{publicando ? "Publicando..." : "Publicar"}</span>
        </Button>
      </div>
    </div>
  )
}