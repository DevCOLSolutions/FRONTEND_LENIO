"use client"

import React from "react"
import { CheckboxProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"

interface CheckboxFieldsProps {
  props: CheckboxProps
  onChange: (props: Partial<CheckboxProps>) => void
}

export default function CheckboxFields({ props, onChange }: CheckboxFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-xs">Etiqueta de la casilla</Label>
        <Input
          value={props.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          className=""
          placeholder="Ej: Cumple con los requisitos establecidos"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Marcado por defecto</Label>
        <Switch
          checked={props.marcadoPorDefecto ?? false}
          onCheckedChange={(checked) => onChange({ marcadoPorDefecto: checked })}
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
