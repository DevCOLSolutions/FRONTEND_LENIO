"use client"

import React from "react"
import { SignatureProps, SignatureCapturaTipo } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

interface SignatureFieldsProps {
  props: SignatureProps
  onChange: (props: Partial<SignatureProps>) => void
}

export default function SignatureFields({ props, onChange }: SignatureFieldsProps) {
  const firmante = props.firmante ?? {}
  const captura = props.captura ?? { tipo: "dibujo" }

  const handleUpdateFirmante = (updates: Partial<typeof firmante>) => {
    onChange({ firmante: { ...firmante, ...updates } })
  }

  const handleUpdateCaptura = (updates: Partial<typeof captura>) => {
    onChange({ captura: { ...captura, ...updates } })
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
        Datos del Firmante
      </p>

      <div className="flex flex-col gap-1">
        <Label className="text-xs">Nombre</Label>
        <Input
          value={firmante.nombre ?? ""}
          onChange={(e) => handleUpdateFirmante({ nombre: e.target.value })}
          className=""
          placeholder="Ej: Lic. Carlos Mendoza"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-xs">Cargo o Rol</Label>
        <Input
          value={firmante.cargo ?? ""}
          onChange={(e) => handleUpdateFirmante({ cargo: e.target.value })}
          className=""
          placeholder="Ej: Docente de Área / Coordinador"
        />
      </div>

      <div className="flex flex-col gap-1">
        <Label className="text-xs">Variable dinámica de nombre (Opcional)</Label>
        <Input
          value={firmante.variableNombre ?? ""}
          onChange={(e) => handleUpdateFirmante({ variableNombre: e.target.value })}
          className="font-mono"
          placeholder="Ej: docente.nombre"
        />
      </div>

      <hr />

      <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
        Método de Captura
      </p>

      <div className="flex flex-col gap-1">
        <Label className="text-xs">Tipo de captura</Label>
        <Select
          value={captura.tipo ?? "dibujo"}
          onValueChange={(val) => handleUpdateCaptura({ tipo: val as SignatureCapturaTipo })}
        >
          <SelectTrigger className="">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="dibujo">Dibujo en pantalla (Trazado táctil/mouse)</SelectItem>
            <SelectItem value="imagen">Carga de imagen escaneada</SelectItem>
            <SelectItem value="texto">Solo texto aclaratorio</SelectItem>
            <SelectItem value="ninguna">Solo línea de firma impresa</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Firma obligatoria</Label>
        <Switch
          checked={captura.requerida ?? false}
          onCheckedChange={(checked) => handleUpdateCaptura({ requerida: checked })}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Mostrar línea de firma</Label>
        <Switch
          checked={props.mostrarLinea ?? true}
          onCheckedChange={(checked) => onChange({ mostrarLinea: checked })}
        />
      </div>
    </div>
  )
}
