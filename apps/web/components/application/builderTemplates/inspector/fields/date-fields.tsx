"use client"

import React from "react"
import { DateProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

interface DateFieldsProps {
  props: DateProps
  onChange: (props: Partial<DateProps>) => void
}

export default function DateFields({ props, onChange }: DateFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-sm">Etiqueta</Label>
        <Input
          value={props.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          className=""
          placeholder="Ej: Fecha de entrega"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-sm">Formato de fecha</Label>
        <Select
          value={props.formato ?? "DD/MM/YYYY"}
          onValueChange={(val) => onChange({ formato: val })}
        >
          <SelectTrigger className="">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="DD/MM/YYYY">DD/MM/AAAA (ej. 25/10/2026)</SelectItem>
            <SelectItem value="YYYY-MM-DD">AAAA-MM-DD (ISO)</SelectItem>
            <SelectItem value="MM/DD/YYYY">MM/DD/AAAA</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Permitir edición al diligenciar</Label>
        <Switch
          checked={props.permitirEdicion ?? true}
          onCheckedChange={(checked) => onChange({ permitirEdicion: checked })}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Obligatorio</Label>
        <Switch
          checked={props.obligatorio ?? false}
          onCheckedChange={(checked) => onChange({ obligatorio: checked })}
        />
      </div>
    </div>
  )
}
