"use client"

import { ClozeProps } from "@/types/builderTemplate/node/template-node-props"
import { Label } from "@workspace/ui/components/label"
import { Input } from "@workspace/ui/components/input"
import { countBlanks } from "@/lib/builderTemplate/answer-key"
import { Switch } from "@workspace/ui/components/switch"
import { Textarea } from "@workspace/ui/components/textarea"

interface ClozeFieldsProps {
  props: ClozeProps
  onChange: (props: Partial<ClozeProps>) => void
}

export default function ClozeFields({ props, onChange }: ClozeFieldsProps) {
  const blanks = countBlanks(props.texto ?? "")
  const setAnswer = (index: number, value: string) => {
    const next = Array.from({ length: blanks }, (_, i) => props.respuestas?.[i] ?? "")
    next[index] = value
    onChange({ respuestas: next })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Texto</Label>
        <Textarea
          value={props.texto ?? ""}
          onChange={(e) => onChange({ texto: e.target.value })}
          rows={4}
          placeholder="Ej: La capital de Colombia es ___ y su río principal es el ___."
        />
        <p className="text-xs text-muted-foreground">Escribe ___ (tres guiones bajos) donde va cada espacio en blanco.</p>
      </div>

      {blanks > 0 && (
        <div className="flex flex-col gap-1.5">
          <Label className="text-sm">Respuestas correctas</Label>
          {Array.from({ length: blanks }, (_, i) => (
            <Input key={i} value={props.respuestas?.[i] ?? ""} onChange={(e) => setAnswer(i, e.target.value)} placeholder={`Espacio ${i + 1}`} aria-label={`Respuesta del espacio ${i + 1}`} />
          ))}
          <p className="text-xs text-muted-foreground">Opcional. Se compara sin importar mayúsculas ni tildes.</p>
        </div>
      )}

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
