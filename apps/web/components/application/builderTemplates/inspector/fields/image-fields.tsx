"use client"

import React from "react"
import { ImageProps, ImagenAjuste } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { Button } from "@workspace/ui/components/button"
import { AlignLeft, AlignCenter, AlignRight } from "lucide-react"
import { TextAlign } from "@/types/builderTemplate/node/template-style"

interface ImageFieldsProps {
  props: ImageProps
  onChange: (props: Partial<ImageProps>) => void
}

export default function ImageFields({ props, onChange }: ImageFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-xs">URL de la imagen</Label>
        <Input
          value={props.src ?? ""}
          onChange={(e) => onChange({ src: e.target.value })}
          className=""
          placeholder="https://ejemplo.com/logo.png"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-xs">Ajuste de imagen</Label>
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
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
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
        <Label className="text-xs">Mantener proporción</Label>
        <Switch
          checked={props.mantenerProporcion ?? true}
          onCheckedChange={(checked) => onChange({ mantenerProporcion: checked })}
        />
      </div>
    </div>
  )
}
