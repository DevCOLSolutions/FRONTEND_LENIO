"use client"

import { LinesEstilo, LinesProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"

interface LinesFieldsProps {
  props: LinesProps
  onChange: (props: Partial<LinesProps>) => void
}

export default function LinesFields({ props, onChange }: LinesFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Estilo</Label>
        <Select value={props.estilo} onValueChange={(estilo) => onChange({ estilo: estilo as LinesEstilo })}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="rayado">Renglones</SelectItem>
            <SelectItem value="cuadriculado">Cuadrícula</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">{props.estilo === "cuadriculado" ? "Filas de cuadros" : "Cantidad de renglones"}</Label>
        <Input
          type="number"
          min={1}
          max={40}
          value={props.cantidad}
          onChange={(e) => onChange({ cantidad: Math.min(40, Math.max(1, Number(e.target.value) || 1)) })}
        />
      </div>
    </div>
  )
}
