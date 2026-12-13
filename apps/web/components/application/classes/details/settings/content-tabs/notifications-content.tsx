"use client"

import React, { useState } from "react"
import { Clase } from "@/types/classes"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { Bell, Mail, GraduationCap, Users, UserCheck } from "lucide-react"

interface NotificationsSettingsTabProps {
  clase: Clase
}

interface NotificationConfig {
  id: string
  label: string
  app: boolean
  email: boolean
}

export function NotificationsSettingsTab({ clase }: NotificationsSettingsTabProps) {
  const [studentNotifs, setStudentNotifs] = useState<NotificationConfig[]>([
    { id: "s1", label: "Nueva actividad o tarea asignada", app: true, email: true },
    { id: "s2", label: "Actividad próxima a vencer (24 horas antes)", app: true, email: false },
    { id: "s3", label: "Calificación publicada por el docente", app: true, email: true },
    { id: "s4", label: "Comentario o retroalimentación del docente", app: true, email: false },
  ])

  const [parentNotifs, setParentNotifs] = useState<NotificationConfig[]>([
    { id: "p1", label: "Inasistencia del acudido registrada", app: true, email: true },
    { id: "p2", label: "Registro de tardanza del acudido", app: true, email: true },
    { id: "p3", label: "Nueva calificación o informe publicado", app: true, email: true },
    { id: "p4", label: "Comunicado enviado por el docente", app: true, email: true },
  ])

  const [teacherNotifs, setTeacherNotifs] = useState<NotificationConfig[]>([
    { id: "t1", label: "Entrega de actividad por parte de un estudiante", app: true, email: false },
    { id: "t2", label: "Solicitud o soporte de justificación de inasistencia", app: true, email: true },
  ])

  const toggleNotif = (
    listSetter: React.Dispatch<React.SetStateAction<NotificationConfig[]>>,
    id: string,
    field: "app" | "email"
  ) => {
    listSetter((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: !item[field] } : item))
    )
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70">
        <h3 className="text-sm font-semibold text-slate-900 flex items-center gap-2">
          <Bell className="h-4 w-4 text-slate-700" /> Eventos de Notificación de la Clase
        </h3>
        <p className="text-xs text-slate-500 mt-0.5">
          Configura qué eventos automáticos generan alertas en Lenio y cuáles envían un resumen por correo electrónico.
        </p>
      </div>

      {/* Table Header Columns */}
      <div className="flex items-center justify-between text-xs font-semibold text-slate-400 uppercase tracking-wider px-2">
        <span>Evento de la clase</span>
        <div className="flex items-center gap-8">
          <span className="flex items-center gap-1"><Bell className="h-3.5 w-3.5" /> En Lenio</span>
          <span className="flex items-center gap-1"><Mail className="h-3.5 w-3.5" /> Correo</span>
        </div>
      </div>

      {/* Estudiantes */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <GraduationCap className="h-4 w-4 text-emerald-600" />
          <h4 className="text-xs font-semibold text-slate-900">Notificaciones a Estudiantes</h4>
        </div>

        <div className="space-y-3">
          {studentNotifs.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{item.label}</span>
              <div className="flex items-center gap-10">
                <Switch
                  checked={item.app}
                  onCheckedChange={() => toggleNotif(setStudentNotifs, item.id, "app")}
                />
                <Switch
                  checked={item.email}
                  onCheckedChange={() => toggleNotif(setStudentNotifs, item.id, "email")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Acudientes */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <Users className="h-4 w-4 text-purple-600" />
          <h4 className="text-xs font-semibold text-slate-900">Notificaciones a Acudientes</h4>
        </div>

        <div className="space-y-3">
          {parentNotifs.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{item.label}</span>
              <div className="flex items-center gap-10">
                <Switch
                  checked={item.app}
                  onCheckedChange={() => toggleNotif(setParentNotifs, item.id, "app")}
                />
                <Switch
                  checked={item.email}
                  onCheckedChange={() => toggleNotif(setParentNotifs, item.id, "email")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Docentes */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <UserCheck className="h-4 w-4 text-sky-600" />
          <h4 className="text-xs font-semibold text-slate-900">Notificaciones a Docentes</h4>
        </div>

        <div className="space-y-3">
          {teacherNotifs.map((item) => (
            <div key={item.id} className="flex items-center justify-between text-xs">
              <span className="font-medium text-slate-700">{item.label}</span>
              <div className="flex items-center gap-10">
                <Switch
                  checked={item.app}
                  onCheckedChange={() => toggleNotif(setTeacherNotifs, item.id, "app")}
                />
                <Switch
                  checked={item.email}
                  onCheckedChange={() => toggleNotif(setTeacherNotifs, item.id, "email")}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <Button className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
        Guardar configuración de notificaciones
      </Button>
    </div>
  )
}
