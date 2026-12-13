"use client"

import React, { useState } from "react"
import { Clase } from "@/types/classes"
import { InheritanceBanner } from "./inheritance-banner"
import { Button } from "@workspace/ui/components/button"
import { Input } from "@workspace/ui/components/input"
import { Label } from "@workspace/ui/components/label"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { Plus, Trash2, Calculator, Award, Percent } from "lucide-react"

interface EvaluationSettingsTabProps {
  clase: Clase
}

interface Category {
  id: string
  name: string
  weight: number
}

const DEFAULT_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Evaluaciones y Exámenes", weight: 40 },
  { id: "cat-2", name: "Talleres y Quices", weight: 30 },
  { id: "cat-3", name: "Proyectos y Laboratorios", weight: 20 },
  { id: "cat-4", name: "Participación y Actitud", weight: 10 },
]

export function EvaluationSettingsTab({ clase }: EvaluationSettingsTabProps) {
  const [isCustomized, setIsCustomized] = useState(false)
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES)
  const [minGrade, setMinGrade] = useState("1.0")
  const [maxGrade, setMaxGrade] = useState("5.0")
  const [passingGrade, setPassingGrade] = useState("3.0")
  const [decimals, setDecimals] = useState("1")
  const [calcMethod, setCalcMethod] = useState("weighted")
  const [roundingRule, setRoundingRule] = useState("tenth")
  const [allowRecoveries, setAllowRecoveries] = useState(true)
  const [allowQualitative, setAllowQualitative] = useState(true)
  const [autoPublish, setAutoPublish] = useState(false)

  const totalCategoryWeight = categories.reduce((sum, c) => sum + c.weight, 0)

  const handleCategoryWeightChange = (id: string, newWeight: number) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, weight: newWeight } : c))
    )
  }

  const handleAddCategory = () => {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: "Nueva Categoría",
      weight: 10,
    }
    setCategories((prev) => [...prev, newCat])
  }

  const handleRemoveCategory = (id: string) => {
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Concepto Transversal: Herencia del Workspace */}
      <InheritanceBanner
        sectionName="Evaluación y Calificaciones"
        isCustomized={isCustomized}
        onToggleCustomized={setIsCustomized}
        inheritedSummary="Escala numérica de 1.0 a 5.0, nota aprobatoria 3.0, 1 decimal con 4 categorías institucionales."
      />

      {/* Escala y Parámetros Numéricos */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-2xs">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <Calculator className="h-4 w-4 text-slate-700" /> Escala y Reglas de Calificación
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">Nota Mínima</Label>
            <Input
              value={minGrade}
              disabled={!isCustomized}
              onChange={(e) => setMinGrade(e.target.value)}
              className="bg-slate-50 text-center font-bold"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">Nota Máxima</Label>
            <Input
              value={maxGrade}
              disabled={!isCustomized}
              onChange={(e) => setMaxGrade(e.target.value)}
              className="bg-slate-50 text-center font-bold"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">Mínima Aprobatoria *</Label>
            <Input
              value={passingGrade}
              disabled={!isCustomized}
              onChange={(e) => setPassingGrade(e.target.value)}
              className="bg-slate-50 text-center font-bold text-emerald-700"
            />
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">Decimales</Label>
            <Select value={decimals} disabled={!isCustomized} onValueChange={setDecimals}>
              <SelectTrigger className="bg-slate-50">
                <SelectValue placeholder="Decimales" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="0">Sin decimales (ej. 4)</SelectItem>
                <SelectItem value="1">1 decimal (ej. 4.2)</SelectItem>
                <SelectItem value="2">2 decimales (ej. 4.25)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">Método de cálculo</Label>
            <Select value={calcMethod} disabled={!isCustomized} onValueChange={setCalcMethod}>
              <SelectTrigger className="bg-slate-50">
                <SelectValue placeholder="Método" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="weighted">Promedio Ponderado por Categorías</SelectItem>
                <SelectItem value="simple">Promedio Simple Directo</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-700">Regla de redondeo</Label>
            <Select value={roundingRule} disabled={!isCustomized} onValueChange={setRoundingRule}>
              <SelectTrigger className="bg-slate-50">
                <SelectValue placeholder="Redondeo" />
              </SelectTrigger>
              <SelectContent className="bg-white">
                <SelectItem value="tenth">Al décimo más cercano (0.1)</SelectItem>
                <SelectItem value="hundredth">Al centésimo más cercano (0.01)</SelectItem>
                <SelectItem value="truncate">Truncar sin redondear</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Categorías de Evaluación */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-2xs">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
              <Award className="h-4 w-4 text-slate-700" /> Categorías de Evaluación
            </h3>
            <p className="text-xs text-slate-500">Distribuye el 100% de la nota final en rubros pedagógicos.</p>
          </div>

          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={`text-xs font-bold px-2.5 py-1 ${
                totalCategoryWeight === 100
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-amber-50 text-amber-700 border-amber-200"
              }`}
            >
              Suma: {totalCategoryWeight}%
            </Badge>
            {isCustomized && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddCategory}
                className="h-8 text-xs gap-1 border-slate-300"
              >
                <Plus className="h-3.5 w-3.5" /> Añadir
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2.5">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 flex items-center justify-between gap-3"
            >
              <Input
                defaultValue={cat.name}
                disabled={!isCustomized}
                className="font-semibold max-w-64 bg-white"
              />

              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <span className="text-xs text-slate-500 font-medium">Peso:</span>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={cat.weight}
                    disabled={!isCustomized}
                    onChange={(e) => handleCategoryWeightChange(cat.id, Number(e.target.value))}
                    className="w-16 text-center font-bold bg-white"
                  />
                  <Percent className="h-3.5 w-3.5 text-slate-400" />
                </div>

                {isCustomized && categories.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveCategory(cat.id)}
                    className="h-7 w-7 text-slate-400 hover:text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Reglas Complementarias (Nivelaciones, Cualitativa, Publicación) */}
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-3.5 text-xs">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-800">Recuperaciones y Nivelaciones</p>
            <p className="text-slate-500">¿Permitir ingresar notas de nivelación que reemplacen calificaciones bajas?</p>
          </div>
          <Switch
            checked={allowRecoveries}
            disabled={!isCustomized}
            onCheckedChange={setAllowRecoveries}
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-800">Equivalencia cualitativa</p>
            <p className="text-slate-500">Mostrar equivalencia (Excelente, Sobresaliente, Aceptable, Insuficiente)</p>
          </div>
          <Switch
            checked={allowQualitative}
            disabled={!isCustomized}
            onCheckedChange={setAllowQualitative}
          />
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
          <div className="space-y-0.5">
            <p className="font-semibold text-slate-800">Publicación automática de notas</p>
            <p className="text-slate-500">Hacer visibles las calificaciones inmediatamente al asignarlas</p>
          </div>
          <Switch
            checked={autoPublish}
            disabled={!isCustomized}
            onCheckedChange={setAutoPublish}
          />
        </div>
      </div>

      {isCustomized && (
        <Button className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
          Guardar ajustes de evaluación
        </Button>
      )}
    </div>
  )
}
