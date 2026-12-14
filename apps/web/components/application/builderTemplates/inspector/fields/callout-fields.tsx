"use client"

import { CalloutProps, CalloutVariante } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Textarea } from "@workspace/ui/components/textarea"
import { CALLOUT_VARIANT_LABEL } from "../../renderer/nodes/callout-renderer"

interface CalloutFieldsProps {
  props: CalloutProps
  onChange: (props: Partial<CalloutProps>) => void
}

export default function CalloutFields({ props, onChange }: CalloutFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Tipo de aviso</Label>
        <Select value={props.variante} onValueChange={(variante) => onChange({ variante: variante as CalloutVariante })}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(CALLOUT_VARIANT_LABEL) as CalloutVariante[]).map((variante) => (
              <SelectItem key={variante} value={variante}>
                {CALLOUT_VARIANT_LABEL[variante]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Título</Label>
        <Input
          value={props.titulo ?? ""}
          onChange={(e) => onChange({ titulo: e.target.value })}
          placeholder={CALLOUT_VARIANT_LABEL[props.variante]}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Mensaje</Label>
        <Textarea
          value={props.texto ?? ""}
          onChange={(e) => onChange({ texto: e.target.value })}
          rows={4}
          placeholder="Ej: Lee todas las instrucciones antes de empezar."
        />
      </div>
    </div>
  )
}
