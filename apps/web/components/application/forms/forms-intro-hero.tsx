"use client"

import React from "react"
import { Button } from "@workspace/ui/components/button"
import { Badge } from "@workspace/ui/components/badge"
import { Sparkles, Plus, Wand2 } from "lucide-react"

interface FormsIntroHeroProps {
  onNewBlankFormat: () => void
  onGenerateWithAI: () => void
}

export const FormsIntroHero: React.FC<FormsIntroHeroProps> = ({
  onNewBlankFormat,
  onGenerateWithAI,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 sm:p-8 text-white shadow-md">
      {/* Background Decorative Element */}
      <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-3xl space-y-4">
        <div className="flex items-center gap-2">
          <Badge className="bg-white/10 hover:bg-white/20 text-white border-white/20 px-2.5 py-0.5 text-xs font-medium backdrop-blur-xs gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" /> Constructor de Formatos con IA
          </Badge>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white leading-tight">
            Diseña y gestiona tus instrumentos pedagógicos
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Crea planes de clase, rúbricas de evaluación, guías de laboratorio y talleres estructurados en minutos. Utiliza el asistente inteligente para redactar criterios pedagógicos y objetivos de aprendizaje.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2 flex-wrap">
          <Button
            onClick={onNewBlankFormat}
            className="h-10 px-4 bg-white text-slate-900 hover:bg-slate-100 font-semibold text-xs gap-2 shadow-xs"
          >
            <Plus className="h-4 w-4 text-slate-900" />
            <span>Crear formato en blanco</span>
          </Button>

          <Button
            onClick={onGenerateWithAI}
            className="h-10 px-4 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs gap-2 shadow-xs"
          >
            <Wand2 className="h-4 w-4 text-amber-300" />
            <span>Generar con Asistente IA</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
