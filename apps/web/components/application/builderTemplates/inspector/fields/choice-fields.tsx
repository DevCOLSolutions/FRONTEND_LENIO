"use client"

import { nanoid } from "nanoid"
import { Plus, X } from "lucide-react"
import { ChoiceProps } from "@/types/builderTemplate/node/template-node-props"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Checkbox } from "@workspace/ui/components/checkbox"
import { Switch } from "@workspace/ui/components/switch"
import { Textarea } from "@workspace/ui/components/textarea"

interface ChoiceFieldsProps {
  props: ChoiceProps
  onChange: (props: Partial<ChoiceProps>) => void
}

export default function ChoiceFields({ props, onChange }: ChoiceFieldsProps) {
  const setOption = (id: string, label: string) =>
    onChange({ opciones: props.opciones.map((o) => (o.id === id ? { ...o, label } : o)) })

  const toggleCorrect = (id: string, checked: boolean) => {
    const current = props.correctas ?? []
    const next = checked ? (props.multiple ? [...current, id] : [id]) : current.filter((c) => c !== id)
    onChange({ correctas: next })
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Pregunta</Label>
        <Textarea
          value={props.label ?? ""}
          onChange={(e) => onChange({ label: e.target.value })}
          rows={2}
          className="resize-none"
          placeholder="Ej: ¿Cuál es la capital de Colombia?"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Opciones</Label>
        <p className="text-xs text-muted-foreground">Marca la casilla de la respuesta correcta (clave para calificar).</p>
        {props.opciones.map((option, index) => (
          <div key={option.id} className="flex items-center gap-1.5">
            <Checkbox
              checked={(props.correctas ?? []).includes(option.id)}
              aria-label={`Opción ${index + 1} es correcta`}
              onCheckedChange={(checked) => toggleCorrect(option.id, checked === true)}
            />
            <Input
              value={option.label}
              onChange={(e) => setOption(option.id, e.target.value)}
              placeholder={`Opción ${index + 1}`}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="size-8 shrink-0 text-muted-foreground hover:text-destructive"
              title="Quitar opción"
              disabled={props.opciones.length <= 2}
              onClick={() => onChange({ opciones: props.opciones.filter((o) => o.id !== option.id), correctas: (props.correctas ?? []).filter((c) => c !== option.id) })}
            >
              <X className="size-4" />
            </Button>
          </div>
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={() => onChange({ opciones: [...props.opciones, { id: nanoid(6), label: "" }] })}
        >
          <Plus className="size-4" />
          Agregar opción
        </Button>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-sm">Permitir varias respuestas</Label>
        <Switch checked={props.multiple ?? false} onCheckedChange={(multiple) => onChange({ multiple, correctas: multiple ? props.correctas : (props.correctas ?? []).slice(0, 1) })} />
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
