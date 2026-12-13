"use client"

import React from "react"
import { TextareaProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"

interface TextareaFieldsProps {
  props: TextareaProps
  onChange: (props: Partial<TextareaProps>) => void
}

export default function TextareaFields({ props, onChange }: TextareaFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-xs">Etiqueta</Label>
        <Input
          value={props.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          className=""
          placeholder="Ej: Observaciones generales"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-xs">Texto sugerido (Placeholder)</Label>
        <Input
          value={props.placeholder ?? ""}
          onChange={(e) => onChange({ placeholder: e.target.value })}
          className=""
          placeholder="Ej: Ingrese aquí las observaciones..."
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Cantidad de filas visuales</Label>
        <Input
          type="number"
          min={2}
          max={20}
          value={props.rows ?? 3}
          onChange={(e) => onChange({ rows: Math.max(1, Number(e.target.value) || 3) })}
          className="w-20 text-center"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Límite de caracteres (Opcional)</Label>
        <Input
          type="number"
          min={0}
          value={props.maxLength ?? ""}
          onChange={(e) => onChange({ maxLength: e.target.value ? Number(e.target.value) : undefined })}
          className="w-24 text-center"
          placeholder="Sin límite"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Obligatorio</Label>
        <Switch
          checked={props.obligatorio ?? false}
          onCheckedChange={(checked) => onChange({ obligatorio: checked })}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Solo lectura</Label>
        <Switch
          checked={props.soloLectura ?? false}
          onCheckedChange={(checked) => onChange({ soloLectura: checked })}
        />
      </div>
    </div>
  )
}
