"use client"

import React from "react"
import { QrProps, QrNivelCorreccion } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

interface QrFieldsProps {
  props: QrProps
  onChange: (props: Partial<QrProps>) => void
}

export default function QrFields({ props, onChange }: QrFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-sm">Contenido o enlace del QR</Label>
        <Input
          value={props.value ?? ""}
          onChange={(e) => onChange({ value: e.target.value })}
          className="font-mono"
          placeholder="https://lenio.edu.co/... o texto"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Tamaño (px)</Label>
        <Input
          type="number"
          min={40}
          max={300}
          value={props.size ?? 120}
          onChange={(e) => onChange({ size: Math.max(30, Number(e.target.value) || 120) })}
          className="w-20 text-center"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-sm">Nivel de corrección de error</Label>
        <Select
          value={props.nivelCorreccion ?? "M"}
          onValueChange={(val) => onChange({ nivelCorreccion: val as QrNivelCorreccion })}
        >
          <SelectTrigger className="">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="L">Bajo (7%)</SelectItem>
            <SelectItem value="M">Medio (15%) - Recomendado</SelectItem>
            <SelectItem value="Q">Cuartil (25%)</SelectItem>
            <SelectItem value="H">Alto (30%)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}
