"use client"

import React from "react"
import { FormsDashboard } from "@/components/application/forms/forms-dashboard"

export default function Page() {
  return (
    <div className="px-6 py-5 space-y-6">
      {/* Head de la sección del constructor de formatos */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-border/70">
        <div>
          <h2 className="text-xl font-medium tracking-tight text-foreground">
            Constructor de formatos
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Crea, personaliza y organiza las plantillas oficiales, circulares y secciones institucionales.
          </p>
        </div>
      </div>

      <FormsDashboard />
    </div>
  )
}