"use client"

import React, { useState } from "react"
import { Clase } from "@/types/classes"
import { InheritanceBanner } from "./inheritance-banner"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import { Calendar, Lock, Unlock, Percent } from "lucide-react"

interface PeriodsSettingsTabProps {
  clase: Clase
}

interface PeriodConfig {
  id: string
  name: string
  startDate: string
  endDate: string
  status: "open" | "closed"
  weight: number
}

const DEFAULT_PERIODS: PeriodConfig[] = [
  { id: "p1", name: "Periodo 1", startDate: "2026-02-01", endDate: "2026-04-15", status: "closed", weight: 20 },
  { id: "p2", name: "Periodo 2", startDate: "2026-04-16", endDate: "2026-06-30", status: "open", weight: 20 },
  { id: "p3", name: "Periodo 3", startDate: "2026-07-01", endDate: "2026-09-20", status: "open", weight: 30 },
  { id: "p4", name: "Periodo 4", startDate: "2026-09-21", endDate: "2026-11-30", status: "open", weight: 30 },
]

export function PeriodsSettingsTab({ clase }: PeriodsSettingsTabProps) {
  const [isCustomized, setIsCustomized] = useState(false)
  const [periods, setPeriods] = useState<PeriodConfig[]>(DEFAULT_PERIODS)
  const [allowPostClosureEdit, setAllowPostClosureEdit] = useState(false)
  const [equalWeights, setEqualWeights] = useState(false)

  const totalWeight = periods.reduce((sum, p) => sum + p.weight, 0)

  const handleWeightChange = (id: string, newWeight: number) => {
    setPeriods((prev) =>
      prev.map((p) => (p.id === id ? { ...p, weight: newWeight } : p))
    )
  }

  const handleEqualizeWeights = () => {
    const equal = Math.round(100 / periods.length)
    setPeriods((prev) => prev.map((p) => ({ ...p, weight: equal })))
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Concepto Transversal: Herencia del Workspace */}
      <InheritanceBanner
        sectionName="Periodos Académicos"
        isCustomized={isCustomized}
        onToggleCustomized={setIsCustomized}
        inheritedSummary="Año dividido en 4 periodos con porcentajes institucionales (20%, 20%, 30%, 30%)."
      />

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900">Estructura de Periodos del Año</h3>
            <p className="text-xs text-slate-500">
              Define las fechas límites, estado de cierre y porcentajes por cada periodo.
            </p>
          </div>
          <Badge variant="outline" className="text-xs font-semibold px-2.5 py-1 bg-slate-100">
            Total Peso: {totalWeight}%
          </Badge>
        </div>

        {/* List of Periods */}
        <div className="space-y-3">
          {periods.map((period, index) => (
            <div
              key={period.id}
              className="p-4 rounded-xl border border-slate-200 bg-white shadow-2xs space-y-3"
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center gap-2">
                  <span className="h-6 w-6 rounded-full bg-slate-900 text-white text-xs font-bold flex items-center justify-center">
                    {index + 1}
                  </span>
                  <Input
                    defaultValue={period.name}
                    disabled={!isCustomized}
                    className="font-semibold max-w-44 bg-slate-50"
                  />
                </div>

                <div className="flex items-center gap-2">
                  {period.status === "closed" ? (
                    <Badge variant="outline" className="text-[10px] bg-red-50 text-red-700 border-red-200 gap-1">
                      <Lock className="h-3 w-3" /> Cerrado
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-[10px] bg-emerald-50 text-emerald-700 border-emerald-200 gap-1">
                      <Unlock className="h-3 w-3" /> Abierto
                    </Badge>
                  )}

                  <div className="flex items-center gap-1">
                    <span className="text-xs text-slate-500 font-medium">Peso:</span>
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={period.weight}
                      disabled={!isCustomized}
                      onChange={(e) => handleWeightChange(period.id, Number(e.target.value))}
                      className="w-16 text-center font-bold bg-slate-50"
                    />
                    <Percent className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                <div className="space-y-1">
                  <Label className="text-[11px] text-slate-500 font-medium">Fecha Inicio</Label>
                  <Input
                    type="date"
                    defaultValue={period.startDate}
                    disabled={!isCustomized}
                    className="bg-slate-50 px-2"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-[11px] text-slate-500 font-medium">Fecha Cierre</Label>
                  <Input
                    type="date"
                    defaultValue={period.endDate}
                    disabled={!isCustomized}
                    className="bg-slate-50 px-2"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Global Period Toggles */}
        <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3.5 text-xs">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-800">Modificación de notas tras el cierre</p>
              <p className="text-slate-500">¿Permitir a los docentes ajustar calificaciones una vez cerrado el periodo?</p>
            </div>
            <Switch
              checked={allowPostClosureEdit}
              disabled={!isCustomized}
              onCheckedChange={setAllowPostClosureEdit}
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-800">Ponderación equitativa</p>
              <p className="text-slate-500">Asignar automáticamente el mismo peso % a todos los periodos</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              disabled={!isCustomized}
              onClick={handleEqualizeWeights}
              className="h-7 text-xs border-slate-300"
            >
              Equiparar a {Math.round(100 / periods.length)}%
            </Button>
          </div>
        </div>

        {isCustomized && (
          <Button className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
            Guardar ajustes de periodos
          </Button>
        )}
      </div>
    </div>
  )
}
