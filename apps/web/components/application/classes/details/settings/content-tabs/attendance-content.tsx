"use client"

import React, { useState } from "react"
import { Clase } from "@/types/classes"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Badge } from "@workspace/ui/components/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@workspace/ui/components/select"
import { CheckCircle2, XCircle, Clock, FileCheck2, UserCheck } from "lucide-react"

interface AttendanceSettingsTabProps {
  clase: Clase
}

export function AttendanceSettingsTab({ clase }: AttendanceSettingsTabProps) {
  const [trackAttendance, setTrackAttendance] = useState(true)
  const [tardinessAffectsScore, setTardinessAffectsScore] = useState(true)
  const [allowJustifications, setAllowJustifications] = useState(true)
  const [modificationRoles, setModificationRoles] = useState("owner_only")
  const [notifyParentsOnAbsence, setNotifyParentsOnAbsence] = useState(true)

  return (
    <div className="space-y-6 pb-6">
      {/* Activar / Desactivar Control de Asistencia */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-800 shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Control de Asistencia en esta Clase</h3>
              <p className="text-xs text-slate-500">Habilitar el registro diario o por sesión pedagógica.</p>
            </div>
          </div>
          <Switch checked={trackAttendance} onCheckedChange={setTrackAttendance} />
        </div>
      </div>

      {trackAttendance && (
        <>
          {/* Estados Disponibles */}
          <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-4 shadow-2xs">
            <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Estados de Asistencia Disponibles
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Presente */}
              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs font-semibold text-emerald-900">Presente</span>
                </div>
                <Badge variant="outline" className="text-[10px] bg-white text-emerald-800 border-emerald-300">
                  Asistencia 100%
                </Badge>
              </div>

              {/* Ausente */}
              <div className="p-3 rounded-xl border border-red-200 bg-red-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <XCircle className="h-4 w-4 text-red-600" />
                  <span className="text-xs font-semibold text-red-900">Ausente</span>
                </div>
                <Badge variant="outline" className="text-[10px] bg-white text-red-800 border-red-300">
                  Inasistencia 0%
                </Badge>
              </div>

              {/* Tardanza */}
              <div className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600" />
                  <span className="text-xs font-semibold text-amber-900">Tardanza</span>
                </div>
                <Badge variant="outline" className="text-[10px] bg-white text-amber-800 border-amber-300">
                  Llegada tardía
                </Badge>
              </div>

              {/* Excusa / Justificada */}
              <div className="p-3 rounded-xl border border-sky-200 bg-sky-50/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileCheck2 className="h-4 w-4 text-sky-600" />
                  <span className="text-xs font-semibold text-sky-900">Excusa / Justificada</span>
                </div>
                <Badge variant="outline" className="text-[10px] bg-white text-sky-800 border-sky-300">
                  No penalizado
                </Badge>
              </div>
            </div>
          </div>

          {/* Reglas de Asistencia */}
          <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-800">¿La tardanza afecta el porcentaje de asistencia?</p>
                <p className="text-slate-500">Contabilizar 2 tardanzas como 1 inasistencia no justificada</p>
              </div>
              <Switch checked={tardinessAffectsScore} onCheckedChange={setTardinessAffectsScore} />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/80">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-800">Permitir justificación de ausencias</p>
                <p className="text-slate-500">Los acudientes o estudiantes pueden adjuntar soportes médicos</p>
              </div>
              <Switch checked={allowJustifications} onCheckedChange={setAllowJustifications} />
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-200/80">
              <div className="space-y-0.5">
                <p className="font-semibold text-slate-800">Notificar inasistencias a los acudientes</p>
                <p className="text-slate-500">Enviar aviso automático a acudientes al marcar ausencia o tardanza</p>
              </div>
              <Switch checked={notifyParentsOnAbsence} onCheckedChange={setNotifyParentsOnAbsence} />
            </div>

            <div className="pt-3 border-t border-slate-200/80 space-y-1.5">
              <p className="font-semibold text-slate-800">¿Quién puede modificar registros de asistencia?</p>
              <Select value={modificationRoles} onValueChange={setModificationRoles}>
                <SelectTrigger className="bg-white max-w-sm">
                  <SelectValue placeholder="Seleccionar permisos" />
                </SelectTrigger>
                <SelectContent className="bg-white">
                  <SelectItem value="owner_only">Solo el docente titular de la clase</SelectItem>
                  <SelectItem value="all_teachers">Cualquier docente asignado a la asignatura</SelectItem>
                  <SelectItem value="admin_only">Docente titular y Coordinación pedagógica</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
            Guardar ajustes de asistencia
          </Button>
        </>
      )}
    </div>
  )
}
