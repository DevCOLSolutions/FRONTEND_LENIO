"use client"

import type { NotasPeriodoContenido, NotasPeriodoProps } from "@/types/builderTemplate/node/template-node-props"
import { Label } from "@workspace/ui/components/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Switch } from "@workspace/ui/components/switch"

interface NotasPeriodoFieldsProps {
  props: NotasPeriodoProps
  onChange: (props: Partial<NotasPeriodoProps>) => void
}

type Option = { [K in keyof NotasPeriodoProps]-?: NotasPeriodoProps[K] extends boolean ? K : never }[keyof NotasPeriodoProps]

const OPTIONS: { key: Option; label: string }[] = [
  { key: "mostrarNota", label: "Nota" },
  { key: "mostrarDesempeno", label: "Desempeño" },
  { key: "mostrarDescriptores", label: "Descriptores" },
  { key: "mostrarObservacion", label: "Observación del docente" },
  { key: "mostrarDocente", label: "Nombre del docente" },
  { key: "mostrarFallas", label: "Fallas" },
  { key: "mostrarPeriodosAnteriores", label: "Periodos anteriores" },
  { key: "mostrarPromedio", label: "Promedio del periodo" },
  { key: "mostrarPuesto", label: "Puesto en el curso" },
  { key: "mostrarEscala", label: "Escala de valoración" },
]

export default function NotasPeriodoFields({ props, onChange }: NotasPeriodoFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground">Este bloque se llena solo con las notas de cada estudiante. Elige qué quieres que muestre.</p>
      <div className="flex flex-col gap-1.5">
        <Label className="text-sm">Mostrar por</Label>
        <Select value={props.contenido} onValueChange={(contenido) => onChange({ contenido: contenido as NotasPeriodoContenido })}>
          <SelectTrigger className="w-full" aria-label="Mostrar por">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="areas-asignaturas">Áreas con sus asignaturas</SelectItem>
            <SelectItem value="asignaturas">Solo asignaturas</SelectItem>
            <SelectItem value="areas">Solo áreas</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {OPTIONS.map(({ key, label }) => (
        <div key={key} className="flex items-center justify-between">
          <Label htmlFor={`notas-${key}`} className="text-sm">{label}</Label>
          <Switch id={`notas-${key}`} checked={props[key]} onCheckedChange={(checked) => onChange({ [key]: checked })} />
        </div>
      ))}
      <div className="flex items-center justify-between">
        <Label htmlFor="notas-color" className="text-sm">Color de los títulos</Label>
        <input
          id="notas-color"
          type="color"
          value={props.colorEncabezado}
          onChange={(e) => onChange({ colorEncabezado: e.target.value })}
          className="size-8 cursor-pointer rounded-md border bg-transparent p-0.5"
        />
      </div>
    </div>
  )
}
