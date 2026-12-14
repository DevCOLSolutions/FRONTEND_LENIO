"use client"

import { TrueFalseProps } from "@/types/builderTemplate/node/template-node-props"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"
import { Textarea } from "@workspace/ui/components/textarea"

interface TrueFalseFieldsProps {
  props: TrueFalseProps
  onChange: (props: Partial<TrueFalseProps>) => void
}

export default function TrueFalseFields({ props, onChange }: TrueFalseFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Afirmación</Label>
        <Textarea
          value={props.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          rows={2}
          className="resize-none"
          placeholder="Ej: El agua hierve a 100 °C al nivel del mar."
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Respuesta correcta</Label>
        <Select
          value={props.correcta === undefined ? "none" : props.correcta ? "true" : "false"}
          onValueChange={(v) => onChange({ correcta: v === "none" ? undefined : v === "true" })}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">Sin clave</SelectItem>
            <SelectItem value="true">Verdadero</SelectItem>
            <SelectItem value="false">Falso</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Numerar automáticamente</Label>
        <Switch checked={props.numerar !== false} onCheckedChange={(numerar) => onChange({ numerar })} />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Obligatorio</Label>
        <Switch checked={props.obligatorio ?? false} onCheckedChange={(obligatorio) => onChange({ obligatorio })} />
      </div>
    </div>
  )
}
