"use client"

import React from "react"
import { TemplateCategory } from "./types"
import { Plus, BookOpen, Award, FileText } from "lucide-react"

interface QuickTemplateOptionsProps {
  onSelectCategory: (category: TemplateCategory | "blank") => void
}

const TEMPLATE_PRESETS = [
  {
    key: "blank",
    title: "Formato en Blanco",
    subtitle: "Diseña libremente agregando bloques, tablas y textos",
    icon: Plus,
    colorClass: "bg-slate-100 text-slate-700 group-hover:bg-slate-900 group-hover:text-white",
  },
  {
    key: "plan_clase",
    title: "Plan de Clase",
    subtitle: "Estructura didáctica por sesiones, objetivos y actividades",
    icon: BookOpen,
    colorClass: "bg-blue-100 text-blue-700 group-hover:bg-blue-600 group-hover:text-white",
  },
  {
    key: "rubrica",
    title: "Rúbrica de Evaluación",
    subtitle: "Matriz con criterios de evaluación y niveles de desempeño",
    icon: Award,
    colorClass: "bg-purple-100 text-purple-700 group-hover:bg-purple-600 group-hover:text-white",
  },
  {
    key: "guia_taller",
    title: "Guía de Trabajo / Taller",
    subtitle: "Documento interactivo con ejercicios y espacios de respuesta",
    icon: FileText,
    colorClass: "bg-emerald-100 text-emerald-700 group-hover:bg-emerald-600 group-hover:text-white",
  },
]

export const QuickTemplateOptions: React.FC<QuickTemplateOptionsProps> = ({
  onSelectCategory,
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-slate-900">Crear un nuevo formato pedagógico</h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {TEMPLATE_PRESETS.map((preset) => {
          const Icon = preset.icon
          return (
            <div
              key={preset.key}
              onClick={() => onSelectCategory(preset.key as TemplateCategory | "blank")}
              className="p-4 rounded-xl border border-slate-200 bg-white hover:border-slate-300 hover:shadow-xs transition-all cursor-pointer group flex flex-col justify-between space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-lg transition-colors ${preset.colorClass}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-[10px] font-semibold text-slate-400 group-hover:text-slate-700">
                  Usar plantilla
                </span>
              </div>

              <div className="space-y-1">
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {preset.title}
                </h4>
                <p className="text-[11px] text-slate-500 leading-snug">
                  {preset.subtitle}
                </p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
