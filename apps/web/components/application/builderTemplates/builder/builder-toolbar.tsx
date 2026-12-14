import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { cn } from "@workspace/ui/lib/utils"
import { templateKindOf } from "@/lib/builderTemplate/template-kind"
import type { TemplateKind } from "@/types/builderTemplate/template"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@workspace/ui/components/dropdown-menu"
import {
  Undo2,
  Redo2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Eye,
  Save,
  ArrowLeft,
  Copy,
  Send,
  Check,
  Loader2,
  ChevronDown,
  LayoutTemplate,
} from "lucide-react"

interface BuilderToolbarProps {
  nombreTemplate: string
  tipo?: TemplateKind
  isDirty?: boolean
  zoom: number
  fitZoom?: boolean
  onFitZoom?: () => void
  puedeDeshacer: boolean
  puedeRehacer: boolean
  guardando?: boolean
  /** El guardado en curso es el automático: solo se refleja en el estado, sin tocar los botones. */
  autoguardando?: boolean
  /** Hora del último guardado en esta sesión, ya formateada. */
  guardadoA?: string | null
  errorGuardado?: boolean
  onVolver?: () => void
  onUndo: () => void
  onRedo: () => void
  onZoomIn: () => void
  onZoomOut: () => void
  onPreview: () => void
  soloLectura?: boolean
  archivado?: boolean
  duplicando?: boolean
  onDuplicarParaEditar: () => void
  onGuardar: () => void
  onGuardarYPublicar: () => void
  onGuardarComoPlantilla: () => void
}

export default function BuilderToolbar({
  nombreTemplate,
  tipo,
  isDirty = false,
  zoom,
  fitZoom = false,
  onFitZoom,
  puedeDeshacer,
  puedeRehacer,
  guardando,
  autoguardando = false,
  guardadoA = null,
  errorGuardado = false,
  onVolver,
  onUndo,
  onRedo,
  onZoomIn,
  onZoomOut,
  onPreview,
  soloLectura = false,
  archivado = false,
  duplicando = false,
  onDuplicarParaEditar,
  onGuardar,
  onGuardarYPublicar,
  onGuardarComoPlantilla,
}: BuilderToolbarProps) {
  return (
    <div className="h-16 border-b flex items-center justify-between px-4 shrink-0 bg-background z-20">
      {/* Left: Back & Title (ancho fijo: el nombre se recorta si no cabe) */}
      <div className="flex w-96 shrink-0 items-center gap-2">
        {onVolver && (
          <>
          <Button
            variant="ghost"
            size="sm"
            onClick={onVolver}
            title="Volver a Lenio Lab"
            className="h-10 shrink-0 gap-1.5 px-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" />
            Lenio Lab
          </Button>

          <div className="hidden h-4 w-px shrink-0 bg-border sm:block" />
          </>
        )}

        <Badge variant="secondary" className={cn("shrink-0 gap-1 border-transparent", templateKindOf(tipo).badgeClass)}>
          {(() => {
            const kind = templateKindOf(tipo)
            return (
              <>
                <kind.icon className="size-3" />
                {kind.label}
              </>
            )
          })()}
        </Badge>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground" title={nombreTemplate}>
          {nombreTemplate}
        </span>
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

      {/* Right: Actions (ancho fijo: el estado de guardado cambia sin mover el resto de la barra) */}
      <div className="flex w-[34rem] shrink-0 items-center justify-end gap-2">
        {!soloLectura && (
          <span
            aria-live="polite"
            title={errorGuardado && isDirty ? "El autoguardado falló; se reintenta con la siguiente edición." : undefined}
            className={cn("mr-1 flex w-40 shrink-0 items-center justify-end gap-1.5 whitespace-nowrap text-xs", errorGuardado && isDirty && !guardando ? "text-destructive" : "text-muted-foreground")}
          >
            {guardando ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                Guardando…
              </>
            ) : isDirty ? (
              errorGuardado ? "No se pudo guardar" : "Cambios sin guardar"
            ) : guardadoA ? (
              <>
                <Check className="size-3 text-success" />
                Guardado · {guardadoA}
              </>
            ) : null}
          </span>
        )}
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5 h-10 text-sm font-medium"
          onClick={onPreview}
        >
          <Eye className="size-3.5" />
          <span className="hidden sm:inline">Vista previa</span>
        </Button>
        {soloLectura ? (
          <>
            <span className="whitespace-nowrap text-xs text-muted-foreground">{archivado ? "Documento archivado · solo lectura" : "Solo lectura · no eres el autor"}</span>
            <Button size="sm" className="h-10 gap-1.5 text-sm font-medium" disabled={duplicando} onClick={onDuplicarParaEditar}>
              <Copy className="size-3.5" />
              <span>{duplicando ? "Duplicando..." : "Duplicar para editar"}</span>
            </Button>
          </>
        ) : (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" className="h-10 min-w-32 gap-1.5 text-sm font-medium" disabled={guardando && !autoguardando}>
              <Save className="size-3.5" />
              <span>{guardando && !autoguardando ? "Guardando..." : "Guardar"}</span>
              <ChevronDown className="size-3.5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={onGuardar}>
              <Save className="size-4" />
              Guardar
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onGuardarYPublicar}>
              <Send className="size-4" />
              Guardar y publicar
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onGuardarComoPlantilla}>
              <LayoutTemplate className="size-4" />
              Guardar como plantilla
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        )}
      </div>
    </div>
  )
}