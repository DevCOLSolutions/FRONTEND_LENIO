"use client"

import React, { useState } from "react"
import { Clase } from "@/types/classes"
import { InheritanceBanner } from "./inheritance-banner"
import { Button } from "@workspace/ui/components/button"
import { Switch } from "@workspace/ui/components/switch"
import { GraduationCap, Users, UserCheck, ShieldCheck } from "lucide-react"

interface PermissionsSettingsTabProps {
  clase: Clase
}

interface RolePermissions {
  teachers: {
    viewStudents: boolean
    editGrades: boolean
    trackAttendance: boolean
    createActivities: boolean
    sendMessages: boolean
  }
  students: {
    viewGrades: boolean
    viewActivities: boolean
    submitHomework: boolean
    viewAttendance: boolean
  }
  parents: {
    viewGrades: boolean
    viewAttendance: boolean
    receiveMessages: boolean
  }
}

const DEFAULT_PERMISSIONS: RolePermissions = {
  teachers: {
    viewStudents: true,
    editGrades: true,
    trackAttendance: true,
    createActivities: true,
    sendMessages: true,
  },
  students: {
    viewGrades: true,
    viewActivities: true,
    submitHomework: true,
    viewAttendance: true,
  },
  parents: {
    viewGrades: true,
    viewAttendance: true,
    receiveMessages: true,
  },
}

export function PermissionsSettingsTab({ clase }: PermissionsSettingsTabProps) {
  const [isCustomized, setIsCustomized] = useState(false)
  const [perms, setPerms] = useState<RolePermissions>(DEFAULT_PERMISSIONS)

  const togglePerm = (role: "teachers" | "students" | "parents", key: string) => {
    setPerms((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [key]: !((prev[role] as any)[key]),
      },
    }))
  }

  return (
    <div className="space-y-6 pb-6">
      {/* Concepto Transversal: Herencia del Workspace */}
      <InheritanceBanner
        sectionName="Permisos y Roles"
        isCustomized={isCustomized}
        onToggleCustomized={setIsCustomized}
        inheritedSummary="Permisos estándar definidos por el Workspace institucional para Docentes, Estudiantes y Acudientes."
      />

      {/* Docentes */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <UserCheck className="h-4 w-4 text-sky-600" />
          <h3 className="text-sm font-semibold text-slate-900">Permisos para Docentes</h3>
        </div>

        <div className="space-y-3 text-xs pt-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Ver listado de estudiantes inscritos</span>
            <Switch
              checked={perms.teachers.viewStudents}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("teachers", "viewStudents")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Editar y modificar calificaciones</span>
            <Switch
              checked={perms.teachers.editGrades}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("teachers", "editGrades")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Registrar y modificar asistencia</span>
            <Switch
              checked={perms.teachers.trackAttendance}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("teachers", "trackAttendance")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Crear actividades, tareas y evaluaciones</span>
            <Switch
              checked={perms.teachers.createActivities}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("teachers", "createActivities")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Enviar avisos y comunicaciones generales</span>
            <Switch
              checked={perms.teachers.sendMessages}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("teachers", "sendMessages")}
            />
          </div>
        </div>
      </div>

      {/* Estudiantes */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <GraduationCap className="h-4 w-4 text-emerald-600" />
          <h3 className="text-sm font-semibold text-slate-900">Permisos para Estudiantes</h3>
        </div>

        <div className="space-y-3 text-xs pt-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Ver sus calificaciones acumuladas</span>
            <Switch
              checked={perms.students.viewGrades}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("students", "viewGrades")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Ver cronograma de actividades de la clase</span>
            <Switch
              checked={perms.students.viewActivities}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("students", "viewActivities")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Entregar tareas y adjuntar evidencias</span>
            <Switch
              checked={perms.students.submitHomework}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("students", "submitHomework")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Ver su registro individual de asistencia</span>
            <Switch
              checked={perms.students.viewAttendance}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("students", "viewAttendance")}
            />
          </div>
        </div>
      </div>

      {/* Acudientes */}
      <div className="p-4 rounded-xl border border-slate-200 bg-white space-y-3 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2">
          <Users className="h-4 w-4 text-purple-600" />
          <h3 className="text-sm font-semibold text-slate-900">Permisos para Acudientes</h3>
        </div>

        <div className="space-y-3 text-xs pt-1">
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Ver boletín de notas de sus acudidos</span>
            <Switch
              checked={perms.parents.viewGrades}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("parents", "viewGrades")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Ver registro de inasistencias y tardanzas</span>
            <Switch
              checked={perms.parents.viewAttendance}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("parents", "viewAttendance")}
            />
          </div>
          <div className="flex items-center justify-between">
            <span className="font-medium text-slate-700">Recibir avisos institucionales y del docente</span>
            <Switch
              checked={perms.parents.receiveMessages}
              disabled={!isCustomized}
              onCheckedChange={() => togglePerm("parents", "receiveMessages")}
            />
          </div>
        </div>
      </div>

      {isCustomized && (
        <Button className="h-9 text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium">
          Guardar permisos de la clase
        </Button>
      )}
    </div>
  )
}
