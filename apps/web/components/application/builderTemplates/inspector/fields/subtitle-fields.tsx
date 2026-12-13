"use client"

import React from "react"
import { SubtitleProps, TituloNivel } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Button } from "@workspace/ui/components/button"

interface SubtitleFieldsProps {
  props: SubtitleProps
  onChange: (props: Partial<SubtitleProps>) => void
}

export default function SubtitleFields({ props, onChange }: SubtitleFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Label className="text-xs">Texto del subtítulo</Label>
        <Input
          value={props.value ?? ""}
          onChange={(e) => onChange({ value: e.target.value })}
          className=""
          placeholder="Escribe el subtítulo aquí"
        />
      </div>

      <div className="flex flex-col gap-1">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
          Nivel de jerarquía
        </p>
        <div className="flex gap-2">
          {([2, 3] as TituloNivel[]).map((level) => (
            <Button
              key={level}
              type="button"
              variant={props.level === level || (!props.level && level === 2) ? "secondary" : "outline"}
              size="sm"
              className="flex-1 h-8 text-xs"
              onClick={() => onChange({ level })}
            >
              H{level}
            </Button>
          ))}
        </div>
      </div>
    </div>
  )
}
