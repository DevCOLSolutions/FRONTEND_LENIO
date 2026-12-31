"use client"

import React, { useState } from "react"
import { ImageProps, ImagenAjuste } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { Button } from "@workspace/ui/components/button"
import { AlignLeft, AlignCenter, AlignRight, Images, ImageIcon, ImageOff, Maximize, Shield } from "lucide-react"
import { useIsInstitutionalWorkspace } from "@/hooks/workspace/use-is-institutional-workspace"
import { useImageUrl } from "@/hooks/builderTemplate/use-image-url"
import GalleryPickerDialog from "../../gallery/gallery-picker-dialog"
import { useImageGallery } from "../../gallery/use-image-gallery"
import { useTemplateBuilderStore } from "@/store/builderTemplate/template-builder-store"
import { TextAlign } from "@/types/builderTemplate/node/template-style"

interface ImageFieldsProps {
  nodeId: string
  props: ImageProps
  onChange: (props: Partial<ImageProps>) => void
}

export default function ImageFields({ nodeId, props, onChange }: ImageFieldsProps) {
  const { images } = useImageGallery()
  const ajustarImagenATamano = useTemplateBuilderStore((s) => s.ajustarImagenATamano)
  const galleryImage = images.find((img) => img.id === props.galleryImageId)
  const [pickerOpen, setPickerOpen] = useState(false)
  const image = useImageUrl(props)
  const isInstitutional = useIsInstitutionalWorkspace()
  const hasImage = Boolean(props.galleryImageId || props.src)
  // Solo las direcciones externas se editan aquí; las de la galería o las incrustadas (documentos antiguos) no.
  const isExternalUrl = props.fuente === "url" && !props.galleryImageId

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-28 items-center justify-center overflow-hidden rounded-lg border bg-background">
        {image.status === "ready" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image.url} alt="" className="max-h-full max-w-full object-contain" />
        ) : image.status === "missing" ? (
          <span className="flex flex-col items-center gap-1 text-xs text-muted-foreground">
            <ImageOff className="size-6 text-muted-foreground/40" />
            Imagen no disponible
          </span>
        ) : (
          <ImageIcon className="size-6 text-muted-foreground/40" />
        )}
      </div>
      <Button type="button" variant="outline" className="w-full gap-2" onClick={() => setPickerOpen(true)}>
        <Images className="size-4" />
        {hasImage ? "Cambiar imagen" : "Elegir de la galería"}
      </Button>
      {isInstitutional && props.fuente !== "escudo" && (
        <Button type="button" variant="outline" className="w-full gap-2" onClick={() => onChange({ fuente: "escudo", galleryImageId: undefined, src: "" })}>
          <Shield className="size-4" />
          Usar el escudo del colegio
        </Button>
      )}
      {props.fuente === "escudo" && (
        <p className="text-xs text-muted-foreground">
          {image.status === "ready" ? "Es el escudo del colegio. Si lo cambias en los datos de la institución, cambia aquí." : "Sube el escudo en Ajustes, en los datos de la institución, y aparecerá aquí."}
        </p>
      )}
      {galleryImage && galleryImage.width > 0 && (
        <Button type="button" variant="outline" className="w-full gap-2" onClick={() => ajustarImagenATamano(nodeId, galleryImage)}>
          <Maximize className="size-4" />
          Ajustar al tamaño de la imagen
        </Button>
      )}
      <GalleryPickerDialog
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        onSelect={(picked) => {
          onChange({ fuente: "gallery", galleryImageId: picked.id, src: "" })
          // El bloque toma el tamaño real de la imagen elegida.
          ajustarImagenATamano(nodeId, picked)
        }}
      />

      <div className="flex flex-col gap-1">
        <Label className="text-sm">O usa una URL</Label>
        <Input
          value={isExternalUrl ? (props.src ?? "") : ""}
          onChange={(e) => onChange({ fuente: "url", galleryImageId: undefined, src: e.target.value })}
          className=""
          placeholder="https://ejemplo.com/logo.png"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-sm">Ajuste de imagen</Label>
        <Select
          value={props.ajuste ?? "contain"}
          onValueChange={(val) => onChange({ ajuste: val as ImagenAjuste })}
        >
          <SelectTrigger className="">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="contain">Contener (Sin distorsión)</SelectItem>
            <SelectItem value="cover">Cubrir espacio completo</SelectItem>
            <SelectItem value="stretch">Estirar al marco</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Alineación
        </p>
        <div className="flex gap-1">
          {(["left", "center", "right"] as TextAlign[]).map((align) => {
            const Icon = align === "left" ? AlignLeft : align === "center" ? AlignCenter : AlignRight
            return (
              <Button
                key={align}
                type="button"
                size="icon"
                variant={props.align === align || (!props.align && align === "center") ? "secondary" : "ghost"}
                className="size-8"
                onClick={() => onChange({ align })}
              >
                <Icon className="size-3.5" />
              </Button>
            )
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Mantener proporción</Label>
        <Switch
          checked={props.mantenerProporcion ?? true}
          onCheckedChange={(checked) => onChange({ mantenerProporcion: checked })}
        />
      </div>
    </div>
  )
}
