"use client"

import React from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs"
import { GeneralSettingsTab } from "./content-tabs/general-content"
import { PeriodsSettingsTab } from "./content-tabs/periods-content"
import { EvaluationSettingsTab } from "./content-tabs/evaluation-content"
import { AttendanceSettingsTab } from "./content-tabs/attendance-content"
import { PermissionsSettingsTab } from "./content-tabs/permissions-content"
import { NotificationsSettingsTab } from "./content-tabs/notifications-content"
import { Clase } from "@/types/classes"

const CLASS_SETTINGS_TABS = {
  general: { label: "General" },
  periods: { label: "Periodos" },
  evaluation: { label: "Evaluación" },
  attendance: { label: "Asistencia" },
  permissions: { label: "Permisos" },
  notifications: { label: "Notificaciones" },
} as const

interface ClassSettingsPageProps {
  clase: Clase
}

export function ClassSettingsPage({ clase }: ClassSettingsPageProps) {
  return (
    <Tabs defaultValue={CLASS_SETTINGS_TABS.general.label} className="w-full">
      <TabsList className="gap-2 mb-4 overflow-x-auto justify-start">
        {Object.entries(CLASS_SETTINGS_TABS).map(([key, tab]) => (
          <TabsTrigger key={tab.label} value={tab.label} className="text-xs">
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent className="w-full focus-visible:outline-none" value={CLASS_SETTINGS_TABS.general.label}>
        <GeneralSettingsTab clase={clase} />
      </TabsContent>
      <TabsContent className="w-full focus-visible:outline-none" value={CLASS_SETTINGS_TABS.periods.label}>
        <PeriodsSettingsTab clase={clase} />
      </TabsContent>
      <TabsContent className="w-full focus-visible:outline-none" value={CLASS_SETTINGS_TABS.evaluation.label}>
        <EvaluationSettingsTab clase={clase} />
      </TabsContent>
      <TabsContent className="w-full focus-visible:outline-none" value={CLASS_SETTINGS_TABS.attendance.label}>
        <AttendanceSettingsTab clase={clase} />
      </TabsContent>
      <TabsContent className="w-full focus-visible:outline-none" value={CLASS_SETTINGS_TABS.permissions.label}>
        <PermissionsSettingsTab clase={clase} />
      </TabsContent>
      <TabsContent className="w-full focus-visible:outline-none" value={CLASS_SETTINGS_TABS.notifications.label}>
        <NotificationsSettingsTab clase={clase} />
      </TabsContent>
    </Tabs>
  )
}
