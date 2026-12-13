"use client"

import React from "react"
import { SpacerProps, DividerProps } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"

interface SpacerFieldsProps {
  props: SpacerProps
  onChange: (props: Partial<SpacerProps>) => void
}

export function SpacerFields({ props, onChange }: SpacerFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Altura del espacio (mm)</Label>
        <Input
          type="number"
          min={2}
          max={100}
          value={props.height ?? 10}
          onChange={(e) => onChange({ height: Math.max(1, Number(e.target.value) || 10) })}
          className="w-20 text-center"
        />
      </div>
    </div>
  )
}

interface DividerFieldsProps {
  props: DividerProps
  onChange: (props: Partial<DividerProps>) => void
}

export function DividerFields({ props, onChange }: DividerFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Label className="text-xs">Grosor de línea (px)</Label>
        <Input
          type="number"
          min={1}
          max={10}
          value={props.thickness ?? 1}
          onChange={(e) => onChange({ thickness: Math.max(1, Number(e.target.value) || 1) })}
          className="w-20 text-center"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Color de línea</Label>
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={props.color ?? "#e2e8f0"}
            onChange={(e) => onChange({ color: e.target.value })}
            className="w-7 h-7 rounded border cursor-pointer"
          />
          <span className="text-xs font-mono text-muted-foreground uppercase">
            {props.color ?? "#e2e8f0"}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Margen superior (mm)</Label>
        <Input
          type="number"
          min={0}
          max={50}
          value={props.marginTop ?? 0}
          onChange={(e) => onChange({ marginTop: Math.max(0, Number(e.target.value) || 0) })}
          className="w-20 text-center"
        />
      </div>

      <div className="flex items-center justify-between">
        <Label className="text-xs">Margen inferior (mm)</Label>
        <Input
          type="number"
          min={0}
          max={50}
          value={props.marginBottom ?? 0}
          onChange={(e) => onChange({ marginBottom: Math.max(0, Number(e.target.value) || 0) })}
          className="w-20 text-center"
        />
      </div>
    </div>
  )
}
