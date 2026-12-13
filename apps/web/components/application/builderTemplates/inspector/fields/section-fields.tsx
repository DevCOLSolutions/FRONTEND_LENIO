"use client"

import React from "react"
import { SectionProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"

interface SectionFieldsProps {
  props: SectionProps
  onChange: (props: Partial<SectionProps>) => void
}

export default function SectionFields({ props, onChange }: SectionFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-xs">Nombre de la sección</Label>
        <Input
          value={props.name ?? ""}
          onChange={(e) => onChange({ name: e.target.value })}
          className=""
          placeholder="Ej: Datos Generales / Evaluación"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Columnas de cuadrícula interna</Label>
        <Input
          type="number"
          min={1}
          max={12}
          value={props.columns ?? 12}
          onChange={(e) => onChange({ columns: Math.min(12, Math.max(1, Number(e.target.value) || 12)) })}
          className="w-20 text-center"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Espaciado interno (gap en mm)</Label>
        <Input
          type="number"
          min={0}
          max={20}
          value={props.gap ?? 0}
          onChange={(e) => onChange({ gap: Math.max(0, Number(e.target.value) || 0) })}
          className="w-20 text-center"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Sección colapsable</Label>
        <Switch
          checked={props.collapsible ?? false}
          onCheckedChange={(checked) => onChange({ collapsible: checked })}
        />
      </div>
    </div>
  )
}
