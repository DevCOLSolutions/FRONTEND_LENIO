"use client"

import React from "react"
import { TableProps, TableColumn } from "@/types/builderTemplate/node/template-node-props"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Button } from "@workspace/ui/components/button"
import { Plus, Trash2 } from "lucide-react"
import { nanoid } from "nanoid"

interface TableFieldsProps {
  props: TableProps
  onChange: (props: Partial<TableProps>) => void
}

export default function TableFields({ props, onChange }: TableFieldsProps) {
  const columns = props.columns ?? []

  const handleAddColumn = () => {
    const newCol: TableColumn = {
      id: `col_${nanoid(5)}`,
      label: `Columna ${columns.length + 1}`,
      width: 30,
    }
    onChange({ columns: [...columns, newCol] })
  }

  const handleUpdateColumn = (index: number, updates: Partial<TableColumn>) => {
    const newCols = [...columns]
    newCols[index] = { ...newCols[index]!, ...updates }
    onChange({ columns: newCols })
  }

  const handleRemoveColumn = (index: number) => {
    const newCols = columns.filter((_, i) => i !== index)
    onChange({ columns: newCols })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Columnas */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
            Columnas ({columns.length})
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleAddColumn}
            className="h-7 text-xs gap-1 px-2"
          >
            <Plus className="size-3" /> Agregar
          </Button>
        </div>

        {columns.length === 0 ? (
          <div className="p-3 border border-dashed rounded text-center text-xs text-muted-foreground">
            Sin columnas. Haz clic en &quot;Agregar&quot; para definir columnas.
          </div>
        ) : (
          <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
            {columns.map((col, idx) => (
              <div
                key={col.id}
                className="flex items-center gap-1.5 p-1.5 border rounded-md bg-slate-50/50"
              >
                <div className="flex-1">
                  <Input
                    value={col.label}
                    onChange={(e) => handleUpdateColumn(idx, { label: e.target.value })}
                    className="bg-white"
                    placeholder="Título columna"
                  />
                </div>
                <div className="w-16">
                  <Input
                    type="number"
                    min={10}
                    max={200}
                    value={col.width ?? 30}
                    onChange={(e) =>
                      handleUpdateColumn(idx, { width: Number(e.target.value) || 30 })
                    }
                    className="bg-white text-center"
                    title="Ancho en mm"
                  />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="size-7 text-muted-foreground hover:text-destructive shrink-0"
                  onClick={() => handleRemoveColumn(idx)}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      <hr />

      {/* Configuración de Filas y Encabezados */}
      <div className="flex flex-col gap-3">
        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide">
          Estructura y Opciones
        </p>

        <div className="flex items-center justify-between">
          <Label className="text-xs">Filas iniciales</Label>
          <Input
            type="number"
            min={1}
            max={50}
            value={props.filasIniciales ?? 3}
            onChange={(e) => onChange({ filasIniciales: Math.max(1, Number(e.target.value) || 1) })}
            className="w-20 text-center"
          />
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-xs">Mostrar encabezado</Label>
          <Switch
            checked={props.mostrarEncabezado ?? true}
            onCheckedChange={(checked) => onChange({ mostrarEncabezado: checked })}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-xs">Mostrar pie de tabla</Label>
          <Switch
            checked={props.mostrarPie ?? false}
            onCheckedChange={(checked) => onChange({ mostrarPie: checked })}
          />
        </div>

        <div className="flex items-center justify-between">
          <Label className="text-xs">Permitir agregar filas</Label>
          <Switch
            checked={props.permitirAgregarFilas ?? true}
            onCheckedChange={(checked) => onChange({ permitirAgregarFilas: checked })}
          />
        </div>
      </div>
    </div>
  )
}
