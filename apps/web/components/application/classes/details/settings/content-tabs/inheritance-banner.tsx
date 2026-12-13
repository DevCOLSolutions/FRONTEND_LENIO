"use client"

import React from "react"
import { Badge } from "@workspace/ui/components/badge"
import { Switch } from "@workspace/ui/components/switch"
import { Building2, Sliders, ShieldCheck } from "lucide-react"

interface InheritanceBannerProps {
  sectionName: string
  isCustomized: boolean
  onToggleCustomized: (customized: boolean) => void
  inheritedSummary?: string
}

export const InheritanceBanner: React.FC<InheritanceBannerProps> = ({
  sectionName,
  isCustomized,
  onToggleCustomized,
  inheritedSummary,
}) => {
  return (
    <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/80 mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <div className="p-2 rounded-lg bg-white border border-slate-200 text-slate-700 shrink-0">
          {isCustomized ? <Sliders className="h-4 w-4 text-amber-600" /> : <Building2 className="h-4 w-4 text-sky-600" />}
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="text-xs font-semibold text-slate-900">
              Configuración de {sectionName}
            </h4>
            {isCustomized ? (
              <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-200 font-medium">
                Personalizada para esta clase
              </Badge>
            ) : (
              <Badge variant="outline" className="text-[10px] bg-sky-50 text-sky-700 border-sky-200 font-medium gap-1">
                <ShieldCheck className="h-3 w-3" /> Heredado del Workspace
              </Badge>
            )}
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">
            {isCustomized
              ? "Esta clase utiliza reglas específicas configuradas por el docente."
              : inheritedSummary || "Esta clase utiliza la configuración predeterminada definida a nivel institucional."}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 shrink-0">
        <span className="text-xs font-medium text-slate-600">Personalizar para esta clase</span>
        <Switch checked={isCustomized} onCheckedChange={onToggleCustomized} />
      </div>
    </div>
  )
}
